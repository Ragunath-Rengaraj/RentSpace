import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BookingService } from '../../../../core/services/booking.service';
import { Space } from '../../../../core/models';
import { environment } from '../../../../../environments/environment';

function futureDateValidator(control: any) {
  const selectedDate = new Date(control.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selectedDate >= today ? null : { pastDate: true };
}

@Component({
  selector: 'app-booking-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>Book This Space</h2>
    <mat-dialog-content>
      <div class="space-summary mb-20">
        <h3>{{ data.space.title }}</h3>
        <p>{{ data.space.rentAmount | currency:'INR':'symbol':'1.0-0' }} / month</p>
      </div>

      <form [formGroup]="bookingForm">
        <mat-form-field appearance="outline" class="w-100 dark-text-field">
          <mat-label>Move-in Date</mat-label>
          <input matInput type="date" formControlName="moveInDate" [min]="minDateStr" class="date-input">
          <mat-error *ngIf="f['moveInDate'].errors?.['required']">Move-in date is required</mat-error>
          <mat-error *ngIf="f['moveInDate'].errors?.['pastDate']">Past dates are not allowed. Please select a future date.</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-100 dark-text-field">
          <mat-label>Special Requests (Optional)</mat-label>
          <textarea matInput formControlName="specialRequests" rows="3" placeholder="Any specific requirements..." class="dark-input"></textarea>
        </mat-form-field>

        <div class="pricing-estimate p-15 bg-light border-radius-8">
           <div class="d-flex justify-content-between mb-10">
              <span>Monthly Rent</span>
              <span>{{ data.space.rentAmount | currency:'INR':'symbol':'1.0-0' }}</span>
           </div>
           <div class="d-flex justify-content-between fontWeight-700">
              <span>Security Deposit</span>
              <span>{{ data.space.depositAmount | currency:'INR':'symbol':'1.0-0' }}</span>
           </div>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-flat-button color="accent" (click)="onSubmit()" [disabled]="loading || bookingForm.invalid">
        {{ loading ? 'Processing...' : 'Confirm Booking' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .w-100 { width: 100%; }
    .space-summary { h3 { margin: 0; color: var(--primary-color); } p { margin: 0; color: #6c757d; } }
    .pricing-estimate { margin-top: 15px; border: 1px solid #eee; }
    .fontWeight-700 { font-weight: 700; }
    
    .dark-text-field {
      ::ng-deep {
        .mat-mdc-text-field-wrapper {
          background-color: #ffffff !important;
        }
        .mat-mdc-form-field-flex {
          padding-top: 4px !important;
        }
        .mat-mdc-input-element, .mat-mdc-select-value, mat-icon {
          color: #222 !important;
        }
        .mat-mdc-form-field-label-wrapper label {
          color: #555 !important;
        }
        .mdc-notched-outline__leading,
        .mdc-notched-outline__notch,
        .mdc-notched-outline__trailing {
          border-color: #ccc !important;
        }
      }
    }
    .date-input, .dark-input {
      color: #222 !important;
    }
  ` ]
})
export class BookingDialogComponent {
  bookingForm: FormGroup;
  loading = false;
  minDateStr = new Date().toISOString().split('T')[0];

  constructor(
    private fb: FormBuilder,
    private bookingService: BookingService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<BookingDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { space: Space }
  ) {
    this.bookingForm = this.fb.group({
      moveInDate: ['', [Validators.required, futureDateValidator]],
      specialRequests: ['']
    });
  }

  get f() { return this.bookingForm.controls; }

  onCancel() {
    this.dialogRef.close();
  }

  onSubmit() {
    if (this.bookingForm.invalid) return;

    this.loading = true;
    const body = {
      ...this.bookingForm.value,
      spaceId: this.data.space.spaceId
    };

    this.bookingService.createBooking(body).subscribe({
      next: () => {
        this.snackBar.open('Booking request submitted successfully!', 'Close', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.snackBar.open(err || 'Failed to submit booking', 'Close', { duration: 5000 });
        this.loading = false;
      }
    });
  }
}

