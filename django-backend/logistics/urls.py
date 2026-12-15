from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

router = DefaultRouter()
router.register("manufacturers", views.ManufacturerViewSet, basename="manufacturers")
router.register("complaints", views.ComplaintViewSet, basename="complaints")

urlpatterns = [
    path("auth/register/", views.register_user, name="register"),
    path("auth/login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/me/", views.current_user, name="current_user"),
    path("pickups/", views.list_pickups, name="list_pickups"),
    path("pickups/register/", views.register_device_and_pickup, name="register_pickup"),
    path("pickups/<str:request_code>/qr/", views.pickup_qr_png, name="pickup_qr"),
    path("pickups/<str:request_code>/partner-status/", views.partner_update_status, name="partner_status"),
    path("pickups/<str:request_code>/inspect/", views.manufacturer_inspect_device, name="oem_inspect"),
    path("pickups/<str:request_code>/recycle/", views.recycler_complete_processing, name="recycler_complete"),
    path("pickups/<str:request_code>/certificate/", views.download_certificate_pdf, name="certificate_pdf"),
    path("ai/evaluate/", views.ai_evaluate_condition, name="ai_evaluate"),
    path("impact/", views.environmental_impact_summary, name="environmental_impact"),
    path("", include(router.urls)),
]
