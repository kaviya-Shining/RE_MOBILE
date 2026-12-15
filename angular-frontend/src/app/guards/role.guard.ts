import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/remobile.models';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  const allowedRoles = (route.data?.['roles'] as UserRole[] | undefined) ?? [];
  const currentRole = auth.userRole();

  if (allowedRoles.length > 0 && (!currentRole || !allowedRoles.includes(currentRole))) {
    return router.createUrlTree(['/']);
  }

  return true;
};
