import io
import uuid
import qrcode
from django.db.models import Count, Sum
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .ai_condition import analyze_phone_condition_opencv
from .models import (
    Complaint,
    DeviceInspection,
    EnvironmentalStatistic,
    ManufacturerProfile,
    MobileDevice,
    PickupAssignment,
    PickupRequest,
    RecyclingCertificate,
    RecyclingRecord,
    RewardPoints,
    TrackingHistory,
)
from .permissions import (
    IsCustomer,
    IsDeliveryPartner,
    IsManufacturer,
    IsPlatformAdmin,
    IsRecyclingPartner,
)
from .serializers import (
    ComplaintSerializer,
    DeviceInspectionSerializer,
    ManufacturerSerializer,
    MobileDeviceCreateSerializer,
    PickupRequestSerializer,
    RecyclingRecordSerializer,
    RegisterSerializer,
)


@api_view(["POST"])
@permission_classes([AllowAny])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    RewardPoints.objects.get_or_create(customer=user, defaults={"available_points": 200, "lifetime_points": 200})
    return Response(RegisterSerializer(user).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    user = request.user
    points = getattr(user, "reward_balance", None)
    return Response({
        "id": user.id,
        "email": user.email,
        "username": user.username,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "role": user.role,
        "available_points": points.available_points if points else 0,
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_pickups(request):
    qs = PickupRequest.objects.select_related("device", "manufacturer").prefetch_related("tracking_events").order_by("-created_at")
    if request.user.role == "CUSTOMER":
        qs = qs.filter(customer=request.user)
    elif request.user.role == "MANUFACTURER" and hasattr(request.user, "manufacturer_profile"):
        qs = qs.filter(manufacturer=request.user.manufacturer_profile)
    return Response(PickupRequestSerializer(qs, many=True).data)


@api_view(["POST"])
@permission_classes([IsCustomer])
def register_device_and_pickup(request):
    device_serializer = MobileDeviceCreateSerializer(data=request.data)
    device_serializer.is_valid(raise_exception=True)
    device = device_serializer.save(customer=request.user)

    code = f"RM-{timezone.now().year}-{uuid.uuid4().hex[:4].upper()}"
    pickup = PickupRequest.objects.create(
        request_code=code,
        device=device,
        customer=request.user,
        manufacturer=device.manufacturer,
        pickup_address=request.data.get("pickup_address", ""),
        pickup_date=request.data.get("pickup_date", timezone.now().date()),
        pickup_window=request.data.get("pickup_window", "13:00-16:00"),
        current_status="Pickup Requested",
    )
    TrackingHistory.objects.create(
        pickup_request=pickup,
        stage="Pickup Requested",
        actor_label=request.user.get_full_name() or request.user.email,
        notes="Device registered with personal data erasure confirmation.",
    )
    return Response(PickupRequestSerializer(pickup).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def ai_evaluate_condition(request):
    uploaded = request.FILES.get("image")
    if not uploaded:
        return Response({"error": "Upload a mobile phone image file."}, status=status.HTTP_400_BAD_REQUEST)
    if uploaded.size > 8 * 1024 * 1024:
        return Response({"error": "Image file exceeds 8 MB limit."}, status=status.HTTP_400_BAD_REQUEST)
    try:
        result = analyze_phone_condition_opencv(uploaded.read())
        return Response(result)
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def pickup_qr_png(request, request_code: str):
    pickup = get_object_or_404(PickupRequest, request_code=request_code)
    img = qrcode.make(pickup.device.qr_token)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return HttpResponse(buf.getvalue(), content_type="image/png")


@api_view(["POST"])
@permission_classes([IsDeliveryPartner])
def partner_update_status(request, request_code: str):
    pickup = get_object_or_404(PickupRequest, request_code=request_code)
    next_status = request.data.get("status")
    qr_token = request.data.get("qr_token", "")

    pickup_pin = pickup.request_code[-4:]
    if next_status == "Device Collected" and qr_token not in (pickup.device.qr_token, pickup_pin):
        return Response({"error": "QR token or 4-digit Pickup PIN mismatch."}, status=status.HTTP_400_BAD_REQUEST)

    pickup.current_status = next_status
    pickup.save(update_fields=["current_status"])

    if next_status == "Device Collected":
        PickupAssignment.objects.filter(pickup_request=pickup).update(
            assignment_status="ACCEPTED", qr_verified_at=timezone.now()
        )

    TrackingHistory.objects.create(
        pickup_request=pickup,
        stage=next_status,
        actor_label=request.user.get_full_name() or request.user.email,
        notes=request.data.get("notes", f"Updated to {next_status}"),
    )
    return Response(PickupRequestSerializer(pickup).data)


@api_view(["POST"])
@permission_classes([IsManufacturer])
def manufacturer_inspect_device(request, request_code: str):
    pickup = get_object_or_404(PickupRequest, request_code=request_code)
    serializer = DeviceInspectionSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(device=pickup.device, inspector=request.user)

    pickup.current_status = "Under Inspection"
    pickup.save(update_fields=["current_status"])
    TrackingHistory.objects.create(
        pickup_request=pickup,
        stage="Under Inspection",
        actor_label=request.user.email,
        notes="Physical inspection recorded by manufacturer QA.",
    )
    return Response(PickupRequestSerializer(pickup).data)


@api_view(["POST"])
@permission_classes([IsRecyclingPartner])
def recycler_complete_processing(request, request_code: str):
    pickup = get_object_or_404(PickupRequest, request_code=request_code)
    serializer = RecyclingRecordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save(device=pickup.device, recycling_partner=request.user.recycler_profile)

    pickup.current_status = "Completed"
    pickup.save(update_fields=["current_status"])

    cert, _ = RecyclingCertificate.objects.get_or_create(
        pickup_request=pickup,
        defaults={
            "certificate_number": f"CERT-{pickup.request_code}",
            "customer": pickup.customer,
            "issued_by": request.user.recycler_profile.facility_name,
            "outcome": request.data.get("recycling_status", "COMPLETED"),
        },
    )
    TrackingHistory.objects.create(
        pickup_request=pickup,
        stage="Completed",
        actor_label=request.user.recycler_profile.facility_name,
        notes=f"Processing completed. Certificate {cert.certificate_number} issued.",
    )
    return Response({"certificate": cert.certificate_number, "status": pickup.current_status})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def download_certificate_pdf(request, request_code: str):
    pickup = get_object_or_404(PickupRequest, request_code=request_code)
    cert = get_object_or_404(RecyclingCertificate, pickup_request=pickup)

    buf = io.BytesIO()
    p = canvas.Canvas(buf, pagesize=A4)
    p.setFont("Helvetica-Bold", 18)
    p.drawString(50, 780, "RE-MOBILE Recycling & Recovery Certificate")
    p.setFont("Helvetica", 11)
    p.drawString(50, 755, "Return Your Phone. Restore Our Planet.")
    p.drawString(50, 720, f"Certificate Number: {cert.certificate_number}")
    p.drawString(50, 700, f"Return Request: {pickup.request_code}")
    p.drawString(50, 680, f"Device: {pickup.device.brand} {pickup.device.model} (IMEI ****{pickup.device.imei_last4})")
    p.drawString(50, 660, f"Authorized Facility: {cert.issued_by}")
    p.drawString(50, 640, f"Processing Outcome: {cert.outcome}")
    p.showPage()
    p.save()

    response = HttpResponse(buf.getvalue(), content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="{cert.certificate_number}.pdf"'
    return response


@api_view(["GET"])
@permission_classes([AllowAny])
def environmental_impact_summary(request):
    totals = EnvironmentalStatistic.objects.aggregate(
        collected=Sum("measured_phones_collected"),
        refurbished=Sum("measured_phones_refurbished"),
        recycled=Sum("measured_phones_recycled"),
        ewaste_kg=Sum("estimated_ewaste_diverted_kg"),
        co2_kg=Sum("estimated_co2_avoided_kg"),
    )
    by_status = list(PickupRequest.objects.values("current_status").annotate(total=Count("id")))
    return Response({"measured_and_estimated": totals, "status_breakdown": by_status})


class ManufacturerViewSet(viewsets.ModelViewSet):
    queryset = ManufacturerProfile.objects.all()
    serializer_class = ManufacturerSerializer
    permission_classes = [IsAuthenticated]


class ComplaintViewSet(viewsets.ModelViewSet):
    queryset = Complaint.objects.all().order_by("-created_at")
    serializer_class = ComplaintSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
