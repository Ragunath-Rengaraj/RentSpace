import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/index';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRoles = route.data['roles'] as Array<UserRole>;
  const userRole = authService.userRole;

  if (authService.isLoggedIn && expectedRoles.includes(userRole!)) {
    return true;
  }

  // Role not authorized or not logged in
  if (authService.isLoggedIn) {
    router.navigate(['/']); // Redirect to home if logged in but wrong role
  } else {
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  }

  return false;
};
