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
    <div class="profile-page">
      <div class="container section-padding">
        <div class="grid-container grid-2">
          <!-- Profile Info -->
          <mat-card class="premium-card profile-card animate-fade-in">
            <mat-card-content>
              <div class="card-header-custom">
                <div class="user-avatar-large">
                  <span class="initials">{{ getInitials() }}</span>
                </div>
                <div class="user-info-header">
                  <h2 class="user-display-name">{{ profileForm.get('fullName')?.value || 'User' }}</h2>
                  <p class="user-display-email">{{ profileForm.get('email')?.value }}</p>
                </div>
              </div>

              <form [formGroup]="profileForm" (ngSubmit)="onUpdateProfile()" class="profile-form">
                <div class="form-group">
                  <label class="custom-label">Full Name</label>
                  <mat-form-field appearance="outline" class="clean-field">
                    <input matInput formControlName="fullName" placeholder="Enter your full name">
                    <mat-icon matPrefix>person_outline</mat-icon>
                  </mat-form-field>
                </div>

                <div class="form-group">
                  <label class="custom-label">Email Address</label>
                  <mat-form-field appearance="outline" class="clean-field readonly-field">
                    <input matInput formControlName="email" readonly>
                    <mat-icon matPrefix>mail_outline</mat-icon>
                  </mat-form-field>
                  <p class="email-hint">📧 Email address cannot be changed</p>
                </div>

                <div class="form-group">
                  <label class="custom-label">Phone Number</label>
                  <mat-form-field appearance="outline" class="clean-field">
                    <input matInput formControlName="phoneNumber" placeholder="Enter phone number">
                    <mat-icon matPrefix>phone_iphone</mat-icon>
                  </mat-form-field>
                </div>

                <div class="form-actions">
                  <button mat-flat-button class="saas-btn primary-btn" [disabled]="loading || profileForm.invalid">
                    <span>Update Profile</span>
                    <mat-icon *ngIf="loading" class="spinner">sync</mat-icon>
                  </button>
                </div>
              </form>
            </mat-card-content>
          </mat-card>

          <!-- Change Password -->
          <mat-card class="premium-card security-card animate-fade-in" style="animation-delay: 0.2s">
            <mat-card-content>
              <div class="card-header-icon">
                <div class="icon-circle security-icon">
                  <mat-icon>lock_outline</mat-icon>
                </div>
                <div class="header-text">
                  <h3>Security</h3>
                  <p>Update your account password</p>
                </div>
              </div>

              <form [formGroup]="passwordForm" (ngSubmit)="onChangePassword()" class="profile-form">
                <div class="form-group">
                  <label class="custom-label">Current Password</label>
                  <mat-form-field appearance="outline" class="clean-field">
                    <input matInput [type]="hideCurrent ? 'password' : 'text'" formControlName="currentPassword">
                    <mat-icon matPrefix>lock_open</mat-icon>
                    <button mat-icon-button matSuffix (click)="hideCurrent = !hideCurrent" type="button">
                      <mat-icon>{{hideCurrent ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                  </mat-form-field>
                </div>

                <div class="form-group">
                  <label class="custom-label">New Password</label>
                  <mat-form-field appearance="outline" class="clean-field">
                    <input matInput [type]="hideNew ? 'password' : 'text'" formControlName="newPassword">
                    <mat-icon matPrefix>vpn_key</mat-icon>
                    <button mat-icon-button matSuffix (click)="hideNew = !hideNew" type="button">
                      <mat-icon>{{hideNew ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                  </mat-form-field>
                  <div class="password-strength" *ngIf="passwordForm.get('newPassword')?.value">
                    <div class="strength-bar" [class]="getPasswordStrength().class"></div>
                    <span class="strength-text">Password Strength: <strong>{{ getPasswordStrength().label }}</strong></span>
                  </div>
                </div>

                <div class="form-group">
                  <label class="custom-label">Confirm New Password</label>
                  <mat-form-field appearance="outline" class="clean-field">
                    <input matInput [type]="hideConfirm ? 'password' : 'text'" formControlName="confirmPassword">
                    <mat-icon matPrefix>verified_user</mat-icon>
                    <button mat-icon-button matSuffix (click)="hideConfirm = !hideConfirm" type="button">
                      <mat-icon>{{hideConfirm ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                  </mat-form-field>
                </div>

                <div class="form-actions">
                  <button mat-flat-button class="saas-btn primary-btn" [disabled]="loadingPwd || passwordForm.invalid">
                    <span>Change Password</span>
                    <mat-icon *ngIf="loadingPwd" class="spinner">sync</mat-icon>
                  </button>
                </div>
              </form>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-page { 
      min-height: calc(100vh - 80px); 
      background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%); 
    }
    
    .premium-card { 
      border-radius: 24px !important; 
      border: none !important; 
      box-shadow: 0 10px 30px -5px rgba(0,0,0,0.05) !important;
      padding: 20px;
    }

    /* Header Section */
    .card-header-custom { text-align: center; margin-bottom: 40px; }
    .user-avatar-large { 
      width: 100px; height: 100px; background: #166534; color: white; 
      border-radius: 50%; display: flex; align-items: center; justify-content: center;
      margin: 0 auto 15px; font-size: 2.5rem; font-weight: 800;
      box-shadow: 0 10px 20px -5px rgba(22, 101, 52, 0.3);
    }
    .user-display-name { margin: 0; font-size: 1.5rem; font-weight: 800; color: #1e293b; }
    .user-display-email { color: #64748b; font-size: 0.95rem; margin-top: 4px; }

    .card-header-icon { display: flex; align-items: center; gap: 15px; margin-bottom: 35px; }
    .icon-circle { 
      width: 48px; height: 48px; border-radius: 14px; display: flex; 
      align-items: center; justify-content: center;
      mat-icon { font-size: 24px; width: 24px; height: 24px; }
    }
    .security-icon { background: #fee2e2; color: #ef4444; }
    .header-text h3 { margin: 0; font-size: 1.2rem; font-weight: 800; color: #1e293b; }
    .header-text p { margin: 0; font-size: 0.85rem; color: #64748b; }

    /* Form Styling */
    .profile-form { display: flex; flex-direction: column; gap: 24px; }
    .form-group { display: flex; flex-direction: column; gap: 8px; }
    .custom-label { font-size: 0.85rem; font-weight: 700; color: #475569; padding-left: 4px; }
    
    .email-hint { font-size: 0.8rem; color: #94a3b8; font-style: italic; margin-top: -4px; padding-left: 4px; }

    /* Password Strength */
    .password-strength { margin-top: 8px; }
    .strength-bar { 
      height: 4px; border-radius: 2px; background: #e2e8f0; margin-bottom: 4px; overflow: hidden;
      position: relative;
      &::after { 
        content: ''; position: absolute; left: 0; top: 0; height: 100%; transition: all 0.3s;
      }
      &.weak::after { width: 33%; background: #ef4444; }
      &.medium::after { width: 66%; background: #f59e0b; }
      &.strong::after { width: 100%; background: #22c55e; }
    }
    .strength-text { font-size: 0.75rem; color: #64748b; }

    /* Button Styling */
    .saas-btn { 
      height: 54px !important; border-radius: 16px !important; font-weight: 800 !important;
      font-size: 1rem !important; transition: all 0.3s !important;
      display: flex !important; align-items: center !important; justify-content: center !important;
      gap: 10px !important;
    }
    .primary-btn { 
      background: #166534 !important; color: white !important;
      box-shadow: 0 10px 20px -5px rgba(22, 101, 52, 0.4) !important;
      &:hover:not(:disabled) { transform: translateY(-2px); background: #15803d !important; box-shadow: 0 15px 25px -5px rgba(22, 101, 52, 0.5) !important; }
      &:disabled { opacity: 0.6; }
    }

    .spinner { animation: rotate 2s linear infinite; }
    @keyframes rotate { 100% { transform: rotate(360deg); } }

    /* Material Overrides */
    ::ng-deep {
      .clean-field {
        .mat-mdc-text-field-wrapper {
          background-color: white !important;
          border-radius: 14px !important;
          padding: 0 16px !important;
          transition: all 0.2s !important;
        }
        .mdc-notched-outline__leading,
        .mdc-notched-outline__notch,
        .mdc-notched-outline__trailing { border-color: #e2e8f0 !important; border-width: 1.5px !important; }
        
        &.mat-focused {
          .mdc-notched-outline__leading,
          .mdc-notched-outline__notch,
          .mdc-notched-outline__trailing { border-color: #166534 !important; border-width: 2px !important; }
        }

        .mat-mdc-form-field-infix { padding-top: 12px !important; padding-bottom: 12px !important; min-height: 52px !important; }
        mat-icon { color: #94a3b8; font-size: 20px; height: 20px; width: 20px; margin-right: 8px; }
      }
      
      .readonly-field { .mat-mdc-text-field-wrapper { background-color: #f8fafc !important; } }
      
      /* Removals */
      .mat-mdc-form-field-subscript-wrapper { display: none !important; }
      .mdc-line-ripple { display: none !important; }
    }
  `]
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  passwordForm: FormGroup;
  loading = false;
  loadingPwd = false;

  // Password visibility
  hideCurrent = true;
  hideNew = true;
  hideConfirm = true;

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

  getInitials(): string {
    const name = this.profileForm.get('fullName')?.value || '';
    if (!name) return '?';
    return name.split(' ').map((n: any) => n[0]).join('').toUpperCase().substring(0, 2);
  }

  getPasswordStrength(): { label: string, class: string } {
    const pwd = this.passwordForm.get('newPassword')?.value || '';
    if (!pwd) return { label: 'None', class: '' };
    if (pwd.length < 6) return { label: 'Weak', class: 'weak' };
    
    const hasLetters = /[a-zA-Z]/.test(pwd);
    const hasNumbers = /[0-9]/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);

    if (hasLetters && hasNumbers && hasSpecial && pwd.length >= 10) return { label: 'Strong', class: 'strong' };
    if (hasLetters && hasNumbers) return { label: 'Medium', class: 'medium' };
    return { label: 'Weak', class: 'weak' };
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
