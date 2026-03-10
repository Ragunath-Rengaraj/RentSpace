import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models';

@Component({
  selector: 'app-register',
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
    MatSelectModule,
    MatSnackBarModule
  ],
  template: `
    <div class="auth-wrapper section-padding">
      <mat-card class="auth-card premium-card animate-fade-in">
        <mat-card-header>
          <mat-card-title>Create Account</mat-card-title>
          <mat-card-subtitle>Join our rental community today</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
            <mat-form-field appearance="outline">
              <mat-label>Full Name</mat-label>
              <input matInput formControlName="fullName" placeholder="John Doe">
              <mat-icon matSuffix>person</mat-icon>
              <mat-error *ngIf="f['fullName'].errors?.['required']">Full name is required</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Email Address</mat-label>
              <input matInput formControlName="email" type="email" placeholder="name@example.com">
              <mat-icon matSuffix>email</mat-icon>
              <mat-error *ngIf="f['email'].errors?.['required']">Email is required</mat-error>
              <mat-error *ngIf="f['email'].errors?.['email']">Enter a valid email</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Phone Number</mat-label>
              <span matPrefix class="phone-prefix">+91 &nbsp;</span>
              <input matInput 
                     formControlName="phoneNumber" 
                     placeholder="9999999999" 
                     maxlength="10"
                     (input)="allowNumbersOnly($event)">
              <mat-icon matSuffix>phone</mat-icon>
              <mat-error *ngIf="f['phoneNumber'].errors?.['required']">Phone number is required</mat-error>
              <mat-error *ngIf="f['phoneNumber'].errors?.['pattern']">Enter a valid 10-digit phone number</mat-error>
            </mat-form-field>


            <mat-form-field appearance="outline">
              <mat-label>I am a...</mat-label>
              <mat-select formControlName="role">
                <mat-option [value]="UserRole.Customer">Customer (looking to rent)</mat-option>
                <mat-option [value]="UserRole.Vendor">Vendor (owner of spaces)</mat-option>
              </mat-select>
              <mat-icon matSuffix>badge</mat-icon>
              <mat-error *ngIf="f['role'].errors?.['required']">Please select a role</mat-error>
            </mat-form-field>

            <div class="password-row">
              <mat-form-field appearance="outline">
                <mat-label>Password</mat-label>
                <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password">
                <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button">
                  <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
                </button>
                <mat-error *ngIf="f['password'].errors?.['required']">Password is required</mat-error>
                <mat-error *ngIf="f['password'].errors?.['minlength']">Min 6 characters required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Confirm Password</mat-label>
                <input matInput [type]="hideConfirmPassword ? 'password' : 'text'" formControlName="confirmPassword">
                <button mat-icon-button matSuffix (click)="hideConfirmPassword = !hideConfirmPassword" type="button">
                  <mat-icon>{{hideConfirmPassword ? 'visibility_off' : 'visibility'}}</mat-icon>
                </button>
                <mat-error *ngIf="f['confirmPassword'].errors?.['required']">Please confirm your password</mat-error>
                <mat-error *ngIf="registerForm.errors?.['passwordMismatch'] && registerForm.get('confirmPassword')?.touched">
                  Passwords do not match
                </mat-error>
              </mat-form-field>
            </div>

            <button mat-flat-button color="primary" class="submit-btn" [disabled]="loading || registerForm.invalid">
              <span *ngIf="!loading">Register</span>
              <span *ngIf="loading">Creating Account...</span>
            </button>
          </form>
        </mat-card-content>

        <mat-card-footer class="auth-footer">
          <p>Already have an account? <a routerLink="/login">Login here</a></p>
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
      max-width: 420px;
      padding: 35px;
      border: 1px solid rgba(0,0,0,0.06);
      margin: 0 auto;

      mat-card-header {
        text-align: center;
        margin-bottom: 25px;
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

        /* Phone Prefix Styling */
        .phone-prefix {
          color: #1a1a1a !important;
          font-weight: 500;
          margin-right: 4px;
          display: flex;
          align-items: center;
          height: 100%;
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
      gap: 12px;
    }
    .password-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      @media (max-width: 600px) {
        grid-template-columns: 1fr;
        gap: 0;
      }
    }
    .submit-btn {
      height: 54px;
      font-size: 1.15rem;
      font-weight: 700;
      margin-top: 20px;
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
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  hidePassword = true;
  hideConfirmPassword = true;
  UserRole = UserRole;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    if (this.authService.isLoggedIn) {
      this.router.navigate(['/']);
    }

    this.registerForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      role: [UserRole.Customer, Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  allowNumbersOnly(event: any) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '').slice(0, 10);
    this.registerForm.get('phoneNumber')?.setValue(input.value, { emitEvent: false });
  }


  passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    return password && confirmPassword && password.value !== confirmPassword.value
      ? { passwordMismatch: true }
      : null;
  };

  get f() { return this.registerForm.controls; }

  onSubmit() {
    if (this.registerForm.invalid) return;

    this.loading = true;
    this.authService.register(this.registerForm.value).subscribe({
      next: (response: any) => {
        this.loading = false;
        this.snackBar.open(
          response?.message || 'Registration successful! Please login.',
          'Close',
          { duration: 4000, panelClass: ['success-snackbar'] }
        );
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading = false;
        console.error('Registration error:', err);
      }
    });
  }
}
