from rest_framework.permissions import BasePermission


class HasRole(BasePermission):
    allowed_roles: tuple[str, ...] = ()

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.role in self.allowed_roles or request.user.is_superuser)
        )


class IsCustomer(HasRole):
    allowed_roles = ("CUSTOMER",)


class IsDeliveryPartner(HasRole):
    allowed_roles = ("DELIVERY_PARTNER",)


class IsManufacturer(HasRole):
    allowed_roles = ("MANUFACTURER",)


class IsRecyclingPartner(HasRole):
    allowed_roles = ("RECYCLING_PARTNER",)


class IsPlatformAdmin(HasRole):
    allowed_roles = ("ADMIN",)
