import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  template: `
    <div class="auth-wrapper section-padding">
      <mat-card class="auth-card premium-card animate-fade-in">
        <mat-card-header>
          <mat-card-title>Welcome Back</mat-card-title>
          <mat-card-subtitle>Login to manage your bookings</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
            <mat-form-field appearance="outline">
              <mat-label>Email Address</mat-label>
              <input matInput formControlName="email" type="email" placeholder="name@example.com">
              <mat-icon matSuffix>email</mat-icon>
              <mat-error *ngIf="f['email'].errors?.['required']">Email is required</mat-error>
              <mat-error *ngIf="f['email'].errors?.['email']">Enter a valid email</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Password</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password">
              <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button">
                <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              <mat-error *ngIf="f['password'].errors?.['required']">Password is required</mat-error>
            </mat-form-field>

            <button mat-flat-button color="primary" class="submit-btn" [disabled]="loading || loginForm.invalid">
              <span *ngIf="!loading">Login</span>
              <span *ngIf="loading">Logging in...</span>
            </button>
          </form>
        </mat-card-content>

        <mat-card-footer class="auth-footer">
          <p>Don't have an account? <a routerLink="/register">Register here</a></p>
        </mat-card-footer>
      </mat-card>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 140px);
      background: #f1f3f5;
    }
    .auth-card {
      width: 100%;
      max-width: 450px;
      padding: 30px;
      border: 1px solid rgba(0,0,0,0.05);

      mat-card-header {
        text-align: center;
        margin-bottom: 30px;
        display: block;
        mat-card-title { font-size: 2.2rem; font-weight: 800; color: #1e4d33; }
        mat-card-subtitle { font-size: 1rem; color: #6c757d; }
      }

      ::ng-deep {
        /* Ensure all form fields are full width and have consistent spacing */
        .mat-mdc-form-field {
          width: 100%;
          margin-bottom: 5px;
        }

        /* Style the MDC Outline properly to fix label overlap */
        .mdc-notched-outline__leading,
        .mdc-notched-outline__notch,
        .mdc-notched-outline__trailing {
          border-color: #ddd !important;
          border-width: 1px !important;
        }

        .mat-mdc-form-field.mat-focused {
          .mdc-notched-outline__leading,
          .mdc-notched-outline__notch,
          .mdc-notched-outline__trailing {
            border-color: var(--primary-color) !important;
            border-width: 2px !important;
          }
        }

        /* Fix label color and positioning */
        .mat-mdc-form-field-label-wrapper label {
          color: #444 !important;
        }

        .mat-mdc-input-element,
        .mat-mdc-select-value {
          color: #1a1a1a !important;
        }

        /* Center icons vertically */
        .mat-mdc-form-field-icon-suffix,
        .mat-mdc-form-field-icon-prefix {
          padding: 0 4px;
          display: flex;
          align-items: center;
        }

        mat-icon {
          color: #555 !important;
        }

        /* Clean up the card internal layout */
        .mat-mdc-text-field-wrapper {
          background-color: #fff !important;
        }
      }
    }
    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .submit-btn {
      height: 54px;
      font-size: 1.15rem;
      font-weight: 700;
      margin-top: 15px;
      border-radius: 8px;
    }
    .auth-footer {
      padding: 24px 0 0;
      text-align: center;
      border-top: 1px solid #f1f3f5;
      margin-top: 24px;
      p { font-size: 0.95rem; color: #444; }
      a { color: var(--primary-color); font-weight: 700; text-decoration: none; &:hover { text-decoration: underline; } }
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  hidePassword = true;
  returnUrl: string;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    if (this.authService.isLoggedIn) {
      this.router.navigate(['/']);
    }

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  get f() { return this.loginForm.controls; }

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.loading = true;
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.snackBar.open('Login Successful!', 'Close', { duration: 3000 });

        if (this.returnUrl === '/') {
          const role = this.authService.userRole?.toString();
          if (role?.toLowerCase() === UserRole.Admin.toLowerCase()) {
            this.router.navigate(['/admin/dashboard']);
          } else if (role?.toLowerCase() === UserRole.Vendor.toLowerCase()) {
            this.router.navigate(['/vendor/dashboard']);
          } else if (role?.toLowerCase() === UserRole.Customer.toLowerCase()) {
            this.router.navigate(['/customer/dashboard']);
          } else {
            this.router.navigate(['/']);
          }
        } else {
          this.router.navigateByUrl(this.returnUrl);
        }
      },
      error: (err) => {
        const errorMsg = err.error?.message || err.error || 'Login Failed';
        this.snackBar.open(errorMsg, 'Close', { duration: 5000 });
        this.loading = false;
      }
    });
  }
}
