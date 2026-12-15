import hashlib
import uuid
from rest_framework import serializers
from .models import (
    Complaint,
    DeviceInspection,
    ManufacturerProfile,
    MobileDevice,
    PickupRequest,
    RecyclingRecord,
    TrackingHistory,
    User,
)


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ("id", "email", "username", "first_name", "last_name", "phone", "role", "password")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class MobileDeviceCreateSerializer(serializers.ModelSerializer):
    raw_imei = serializers.CharField(write_only=True, min_length=4, max_length=20)
    masked_imei = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = MobileDevice
        fields = (
            "id",
            "manufacturer",
            "brand",
            "model",
            "raw_imei",
            "masked_imei",
            "device_age_months",
            "declared_condition",
            "storage_gb",
            "powers_on",
            "data_erased_confirmed",
            "qr_token",
        )
        read_only_fields = ("qr_token",)

    def validate_data_erased_confirmed(self, value):
        if not value:
            raise serializers.ValidationError(
                "Personal data erasure confirmation is mandatory before pickup."
            )
        return value

    def get_masked_imei(self, obj):
        return f"***********{obj.imei_last4}"

    def create(self, validated_data):
        raw_imei = validated_data.pop("raw_imei")
        digits = "".join(ch for ch in raw_imei if ch.isdigit())
        if len(digits) < 4:
            raise serializers.ValidationError("IMEI must contain at least 4 digits.")
        validated_data["imei_hash"] = hashlib.sha256(digits.encode("utf-8")).hexdigest()
        validated_data["imei_last4"] = digits[-4:]
        validated_data["qr_token"] = f"RMQR-{uuid.uuid4().hex[:8].upper()}"
        return super().create(validated_data)


class TrackingHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = TrackingHistory
        fields = ("id", "stage", "actor_label", "notes", "event_timestamp")


class PickupRequestSerializer(serializers.ModelSerializer):
    brand = serializers.CharField(source="device.brand", read_only=True)
    model = serializers.CharField(source="device.model", read_only=True)
    masked_imei = serializers.SerializerMethodField()
    qr_token = serializers.CharField(source="device.qr_token", read_only=True)
    tracking_events = TrackingHistorySerializer(many=True, read_only=True)

    class Meta:
        model = PickupRequest
        fields = (
            "id",
            "request_code",
            "brand",
            "model",
            "masked_imei",
            "qr_token",
            "pickup_address",
            "pickup_date",
            "pickup_window",
            "current_status",
            "tracking_events",
            "created_at",
        )

    def get_masked_imei(self, obj):
        return f"***********{obj.device.imei_last4}"


class ManufacturerSerializer(serializers.ModelSerializer):
    class Meta:
        model = ManufacturerProfile
        fields = (
            "id",
            "company_name",
            "supported_brands",
            "api_integration_ready",
            "registration_status",
        )


class DeviceInspectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceInspection
        fields = "__all__"
        read_only_fields = ("inspector", "inspected_at")


class RecyclingRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = RecyclingRecord
        fields = "__all__"
        read_only_fields = ("recycling_partner", "processed_at")


class ComplaintSerializer(serializers.ModelSerializer):
    class Meta:
        model = Complaint
        fields = "__all__"
        read_only_fields = ("user", "created_at")
