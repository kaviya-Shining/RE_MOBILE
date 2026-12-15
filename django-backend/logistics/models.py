from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        CUSTOMER = "CUSTOMER", "Customer"
        DELIVERY_PARTNER = "DELIVERY_PARTNER", "Delivery Partner"
        MANUFACTURER = "MANUFACTURER", "Manufacturer"
        RECYCLING_PARTNER = "RECYCLING_PARTNER", "Recycling Partner"
        ADMIN = "ADMIN", "Administrator"

    email = models.EmailField(unique=True)
    role = models.CharField(max_length=24, choices=Role.choices, default=Role.CUSTOMER)
    phone = models.CharField(max_length=32, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]


class CustomerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="customer_profile")
    default_address = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    data_wipe_acknowledged_count = models.PositiveIntegerField(default=0)


class ManufacturerProfile(models.Model):
    class RegistrationStatus(models.TextChoices):
        PENDING = "PENDING", "Pending Review"
        APPROVED = "APPROVED", "Approved"
        SUSPENDED = "SUSPENDED", "Suspended"

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="manufacturer_profile")
    company_name = models.CharField(max_length=150)
    supported_brands = models.JSONField(default=list)
    api_integration_ready = models.BooleanField(default=False)
    registration_status = models.CharField(
        max_length=16, choices=RegistrationStatus.choices, default=RegistrationStatus.PENDING
    )
    created_at = models.DateTimeField(auto_now_add=True)


class DeliveryPartner(models.Model):
    class Availability(models.TextChoices):
        AVAILABLE = "AVAILABLE", "Available"
        ON_ROUTE = "ON_ROUTE", "On Route"
        INACTIVE = "INACTIVE", "Inactive"

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="delivery_profile")
    vehicle_type = models.CharField(max_length=80)
    service_zone = models.CharField(max_length=120)
    availability_status = models.CharField(
        max_length=16, choices=Availability.choices, default=Availability.AVAILABLE
    )
    completed_pickups = models.PositiveIntegerField(default=0)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=5.00)


class RecyclingPartner(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="recycler_profile")
    facility_name = models.CharField(max_length=160)
    authorization_license = models.CharField(max_length=100, unique=True)
    facility_address = models.CharField(max_length=255)
    processing_capabilities = models.JSONField(default=list)
    registration_status = models.CharField(max_length=16, default="APPROVED")


class CollectionCentre(models.Model):
    manufacturer = models.ForeignKey(
        ManufacturerProfile, on_delete=models.CASCADE, related_name="collection_centres"
    )
    centre_name = models.CharField(max_length=150)
    address = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)


class MobileDevice(models.Model):
    class Condition(models.TextChoices):
        EXCELLENT = "Excellent", "Excellent"
        GOOD = "Good", "Good"
        FAIR = "Fair", "Fair"
        POOR = "Poor", "Poor"

    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="devices")
    manufacturer = models.ForeignKey(ManufacturerProfile, on_delete=models.PROTECT)
    brand = models.CharField(max_length=80)
    model = models.CharField(max_length=120)
    imei_hash = models.CharField(max_length=64)
    imei_last4 = models.CharField(max_length=4)
    device_age_months = models.PositiveSmallIntegerField()
    declared_condition = models.CharField(max_length=16, choices=Condition.choices)
    storage_gb = models.PositiveSmallIntegerField(default=128)
    powers_on = models.BooleanField(default=True)
    data_erased_confirmed = models.BooleanField(default=False)
    qr_token = models.CharField(max_length=64, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)


class DeviceImage(models.Model):
    device = models.ForeignKey(MobileDevice, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="device_photos/%Y/%m/")
    ai_preliminary_grade = models.CharField(max_length=16, blank=True)
    ai_findings = models.JSONField(null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)


class PickupRequest(models.Model):
    STATUS_CHOICES = [
        ("Pickup Requested", "Pickup Requested"),
        ("Partner Assigned", "Partner Assigned"),
        ("Pickup Confirmed", "Pickup Confirmed"),
        ("Device Collected", "Device Collected"),
        ("In Transit", "In Transit"),
        ("Received at Collection Centre", "Received at Collection Centre"),
        ("Under Inspection", "Under Inspection"),
        ("Refurbishment / Recycling", "Refurbishment / Recycling"),
        ("Completed", "Completed"),
    ]

    request_code = models.CharField(max_length=32, unique=True)
    device = models.OneToOneField(MobileDevice, on_delete=models.CASCADE, related_name="pickup_request")
    customer = models.ForeignKey(User, on_delete=models.PROTECT, related_name="pickup_requests")
    manufacturer = models.ForeignKey(ManufacturerProfile, on_delete=models.PROTECT)
    collection_centre = models.ForeignKey(CollectionCentre, on_delete=models.SET_NULL, null=True, blank=True)
    pickup_address = models.CharField(max_length=255)
    pickup_date = models.DateField()
    pickup_window = models.CharField(max_length=40)
    current_status = models.CharField(max_length=40, choices=STATUS_CHOICES, default="Pickup Requested")
    created_at = models.DateTimeField(auto_now_add=True)


class PickupAssignment(models.Model):
    pickup_request = models.ForeignKey(PickupRequest, on_delete=models.CASCADE, related_name="assignments")
    delivery_partner = models.ForeignKey(DeliveryPartner, on_delete=models.PROTECT)
    assignment_status = models.CharField(max_length=16, default="ASSIGNED")
    qr_verified_at = models.DateTimeField(null=True, blank=True)
    assigned_at = models.DateTimeField(auto_now_add=True)


class TrackingHistory(models.Model):
    pickup_request = models.ForeignKey(PickupRequest, on_delete=models.CASCADE, related_name="tracking_events")
    stage = models.CharField(max_length=80)
    actor_label = models.CharField(max_length=120)
    notes = models.TextField(blank=True)
    event_timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["event_timestamp"]


class DeviceInspection(models.Model):
    device = models.ForeignKey(MobileDevice, on_delete=models.CASCADE, related_name="inspections")
    inspector = models.ForeignKey(User, on_delete=models.PROTECT)
    verified_condition = models.CharField(max_length=16, choices=MobileDevice.Condition.choices)
    screen_status = models.CharField(max_length=80)
    battery_health_pct = models.PositiveSmallIntegerField()
    reusable_components = models.JSONField(default=list)
    inspection_notes = models.TextField(blank=True)
    inspected_at = models.DateTimeField(auto_now_add=True)


class RefurbishmentRecord(models.Model):
    device = models.ForeignKey(MobileDevice, on_delete=models.CASCADE, related_name="refurbishments")
    partner = models.ForeignKey(User, on_delete=models.PROTECT)
    components_replaced = models.JSONField(default=list)
    refurb_status = models.CharField(max_length=32, default="IN_PROGRESS")
    updated_at = models.DateTimeField(auto_now=True)


class RecyclingRecord(models.Model):
    device = models.ForeignKey(MobileDevice, on_delete=models.CASCADE, related_name="recycling_records")
    recycling_partner = models.ForeignKey(RecyclingPartner, on_delete=models.PROTECT)
    recovered_components = models.JSONField(default=list)
    material_weight_grams = models.DecimalField(max_digits=8, decimal_places=2)
    recycling_status = models.CharField(max_length=32, default="COMPLETED")
    processed_at = models.DateTimeField(auto_now_add=True)


class RewardPoints(models.Model):
    customer = models.OneToOneField(User, on_delete=models.CASCADE, related_name="reward_balance")
    available_points = models.IntegerField(default=0)
    lifetime_points = models.IntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)


class RewardTransaction(models.Model):
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="reward_transactions")
    pickup_request = models.ForeignKey(PickupRequest, on_delete=models.SET_NULL, null=True, blank=True)
    points_delta = models.IntegerField()
    description = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)


class RecyclingCertificate(models.Model):
    certificate_number = models.CharField(max_length=64, unique=True)
    pickup_request = models.OneToOneField(PickupRequest, on_delete=models.CASCADE, related_name="certificate")
    customer = models.ForeignKey(User, on_delete=models.PROTECT)
    issued_by = models.CharField(max_length=160)
    outcome = models.CharField(max_length=80)
    issued_at = models.DateTimeField(auto_now_add=True)


class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    title = models.CharField(max_length=150)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class Complaint(models.Model):
    user = models.ForeignKey(User, on_delete=models.PROTECT)
    pickup_request = models.ForeignKey(PickupRequest, on_delete=models.SET_NULL, null=True, blank=True)
    subject = models.CharField(max_length=160)
    description = models.TextField()
    status = models.CharField(max_length=16, default="OPEN")
    resolution_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class EnvironmentalStatistic(models.Model):
    period_month = models.CharField(max_length=7, unique=True)
    measured_phones_collected = models.PositiveIntegerField(default=0)
    measured_phones_refurbished = models.PositiveIntegerField(default=0)
    measured_phones_recycled = models.PositiveIntegerField(default=0)
    estimated_ewaste_diverted_kg = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    estimated_co2_avoided_kg = models.DecimalField(max_digits=10, decimal_places=2, default=0)
