import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  template: `
    <div class="profile-page container section-padding">
      <div class="grid-container grid-2">
        <!-- Profile Info -->
        <mat-card class="premium-card animate-fade-in">
          <mat-card-header>
            <mat-icon mat-card-avatar color="primary">account_circle</mat-icon>
            <mat-card-title>My Profile</mat-card-title>
            <mat-card-subtitle>Manage your personal information</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content class="mt-20">
            <form [formGroup]="profileForm" (ngSubmit)="onUpdateProfile()" class="profile-form">
               <mat-form-field appearance="outline">
                  <mat-label>Full Name</mat-label>
                  <input matInput formControlName="fullName">
               </mat-form-field>
               <mat-form-field appearance="outline">
                  <mat-label>Email Address</mat-label>
                  <input matInput formControlName="email" readonly>
                  <mat-hint>Email cannot be changed</mat-hint>
               </mat-form-field>
               <mat-form-field appearance="outline">
                  <mat-label>Phone Number</mat-label>
                  <input matInput formControlName="phoneNumber">
               </mat-form-field>

               <button mat-flat-button color="primary" class="w-100" [disabled]="loading || profileForm.invalid">
                  Update Profile
               </button>
            </form>
          </mat-card-content>
        </mat-card>

        <!-- Change Password -->
        <mat-card class="premium-card animate-fade-in" style="animation-delay: 0.2s">
          <mat-card-header>
            <mat-icon mat-card-avatar color="accent">lock</mat-icon>
            <mat-card-title>Security</mat-card-title>
            <mat-card-subtitle>Change your account password</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content class="mt-20">
            <form [formGroup]="passwordForm" (ngSubmit)="onChangePassword()" class="profile-form">
               <mat-form-field appearance="outline">
                  <mat-label>Current Password</mat-label>
                  <input matInput type="password" formControlName="currentPassword">
               </mat-form-field>
               <mat-form-field appearance="outline">
                  <mat-label>New Password</mat-label>
                  <input matInput type="password" formControlName="newPassword">
               </mat-form-field>
               <mat-form-field appearance="outline">
                  <mat-label>Confirm New Password</mat-label>
                  <input matInput type="password" formControlName="confirmPassword">
               </mat-form-field>

               <button mat-flat-button color="primary" class="w-100" [disabled]="loadingPwd || passwordForm.invalid">
                  Change Password
               </button>
            </form>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .profile-form { 
      display: flex; 
      flex-direction: column; 
      gap: 15px; 
      padding: 10px 0; 
    }
    .w-100 { 
      width: 100%; 
      height: 52px; 
      border-radius: 8px; 
      font-weight: 700; 
      margin-top: 15px; 
      color: #fff !important;
    }
    .mt-20 { margin-top: 20px; }

    ::ng-deep {
      /* Force white background and light border */
      .mat-mdc-text-field-wrapper {
        background-color: #ffffff !important;
        transition: all 0.3s ease !important;
      }

      /* Clean bordered look */
      .mdc-notched-outline__leading,
      .mdc-notched-outline__notch,
      .mdc-notched-outline__trailing {
        border-color: #ddd !important;
        border-width: 1px !important;
      }

      /* Fix labels and text contrast */
      .mat-mdc-form-field-label-wrapper label {
        color: #333 !important;
        font-weight: 500 !important;
      }

      .mat-mdc-input-element {
        color: #222 !important;
      }

      /* Focus state */
      .mat-mdc-form-field.mat-focused {
        .mdc-notched-outline__leading,
        .mdc-notched-outline__notch,
        .mdc-notched-outline__trailing {
          border-color: var(--primary-color) !important;
          border-width: 2px !important;
        }
      }

      /* Ensure full width */
      .mat-mdc-form-field {
        width: 100%;
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  passwordForm: FormGroup;
  loading = false;
  loadingPwd = false;

  constructor(private fb: FormBuilder, private authService: AuthService, private snackBar: MatSnackBar) {
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      email: [{ value: '', disabled: true }],
      phoneNumber: ['']
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.authService.getProfile().subscribe(user => {
      this.profileForm.patchValue(user);
    });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value ? null : { mismatch: true };
  }

  onUpdateProfile() {
    if (this.profileForm.invalid) return;
    this.loading = true;
    this.authService.updateProfile(this.profileForm.getRawValue()).subscribe({
      next: () => {
        this.snackBar.open('Profile updated successfully!', 'Close', { duration: 3000 });
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onChangePassword() {
    if (this.passwordForm.invalid) return;
    this.loadingPwd = true;
    this.authService.changePassword(this.passwordForm.value).subscribe({
      next: () => {
        this.snackBar.open('Password changed successfully!', 'Close', { duration: 3000 });
        this.passwordForm.reset();
        this.loadingPwd = false;
      },
      error: (err) => {
        this.snackBar.open(err || 'Failed to change password', 'Close', { duration: 5000 });
        this.loadingPwd = false;
      }
    });
  }
}
