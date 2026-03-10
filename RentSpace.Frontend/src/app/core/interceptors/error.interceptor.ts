import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred. Please try again.';

      if (error.status === 0) {
        message = 'Cannot connect to server. Please ensure the backend is running on port 7111.';
      } else if (error.status === 400) {
        message = error.error?.message || error.error?.title || 'Invalid request data.';
      } else if (error.status === 401) {
        message = 'Session expired. Please login again.';
        router.navigate(['/auth/login']);
      } else if (error.status === 403) {
        message = 'You are not authorized to perform this action.';
      } else if (error.status === 404) {
        message = 'Resource not found.';
      } else if (error.status === 409) {
        message = error.error?.message || 'A conflict occurred (e.g., email already registered).';
      } else if (error.status === 500) {
        message = error.error?.message || 'Server error. Please try again later.';
      } else if (typeof error.error === 'string') {
        message = error.error;
      } else if (error.error?.message) {
        message = error.error.message;
      } else if (error.message) {
        message = error.message;
      }

      snackBar.open(message, 'Close', {
        duration: 6000,
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
        panelClass: ['error-snackbar']
      });

      return throwError(() => error);
    })
  );
};
