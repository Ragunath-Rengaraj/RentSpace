import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/index';

/**
 * Guard to ensure the user has one of the required roles for a route.
 * Redirects to home or login if unauthorized.
 */
export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Get roles list from route data
  const authorizedRoles = route.data['roles'] as Array<UserRole>;
  const currentUserRole = authService.userRole?.toString().toLowerCase();

  const isAuthorized = authService.isLoggedIn && 
    authorizedRoles.some(role => role.toLowerCase() === currentUserRole);

  if (isAuthorized) {
    return true;
  }

  // Handle unauthorized access: redirect based on login status
  if (authService.isLoggedIn) {
    // Already logged in, just don't have the right permissions
    router.navigate(['/']);
  } else {
    // Not logged in at all, send to login with return URL
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  }

  return false;
};
