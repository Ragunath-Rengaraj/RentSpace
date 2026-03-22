import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BookingService } from '../../../../core/services/booking.service';
import { Listing } from '../../../../core/models';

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
    <div class="booking-dialog-container">
      <header class="dialog-header">
        <h2 mat-dialog-title>{{ currentStep === 'select' ? 'Select Schedule' : 'Confirm Booking' }}</h2>
        <p class="subtitle">{{ currentStep === 'select' ? 'Secure your slot in 2 simple steps' : 'Review your details before final booking' }}</p>
      </header>

      <mat-dialog-content>
        <!-- Step 1: Selection -->
        <ng-container *ngIf="currentStep === 'select'">
          <div class="listing-mini-card mb-24">
            <div class="card-info">
              <h3>{{ data.listing.title }}</h3>
              <span class="location"><mat-icon>location_on</mat-icon> {{ data.listing.city }}</span>
            </div>
            <div class="card-price">
              {{ data.listing.basePrice | currency:'INR':'symbol':'1.0-0' }}
              <small>/ {{ data.listing.pricingUnit }}</small>
            </div>
          </div>

          <form [formGroup]="bookingForm" class="booking-form-grid">
            <div class="section-label">1. Choose Date</div>
            <div class="native-date-wrapper mb-24">
              <label class="native-date-label">Select Date</label>
              <input type="date" formControlName="moveInDate" 
                     [min]="minDateStr" [max]="maxDateStr" (change)="onDateChange()" 
                     (click)="onDateInputClick($event)"
                     class="native-date-input"
                     placeholder="DD/MM/YYYY">
              
              <div class="helper-text-container">
                 <span class="calendar-helper-text">Click 📅 to pick a date</span>
              </div>

              <div class="mt-8" *ngIf="dateError && showTimeSlots">
                 <span class="error-msg">{{ dateError }}</span>
              </div>
              <div class="mt-8" *ngIf="!dateError && showTimeSlots">
                 <span class="native-date-hint">{{ dateHint }}</span>
              </div>
            </div>

            <ng-container *ngIf="bookingForm.get('moveInDate')?.value && showTimeSlots">
              <div class="section-label mt-24">2. Select Time Slots (Max 2)</div>
              
              <div class="selection-status mb-12">
                <div class="count-chip" [class.full]="selectedSlots.length === 2">
                  <mat-icon>{{ selectedSlots.length === 2 ? 'check_circle' : 'info' }}</mat-icon>
                  <span>{{ selectedSlots.length }}/2 selected</span>
                </div>
                <span class="error-msg" *ngIf="slotError">{{ slotError }}</span>
              </div>

              <div class="slots-container">
                <div class="slots-grid">
                  <div *ngFor="let slot of timeSlots" 
                       class="slot-item" 
                       [class.selected]="isSelected(slot)"
                       [class.disabled]="isSlotBooked(slot)"
                       (click)="handleSlotClick(slot)">
                    <span class="time">{{ slot.split(' - ')[0] }}</span>
                    <span class="availability">{{ isSlotBooked(slot) ? 'BOOKED' : 'FREE' }}</span>
                  </div>
                </div>
              </div>
            </ng-container>

            <div class="mt-24">
              <div class="section-label">3. Special Requests (Optional)</div>
              <mat-form-field appearance="outline" class="w-100 premium-field">
                <mat-label>Message for Vendor</mat-label>
                <textarea matInput formControlName="specialRequests" rows="2" placeholder="e.g., extra chairs, specific equipment..."></textarea>
              </mat-form-field>
            </div>
          </form>
        </ng-container>

        <!-- Step 2: Confirmation -->
        <ng-container *ngIf="currentStep === 'confirm'">
          <div class="confirmation-summary p-24">
            <div class="summary-header">
              <span class="badge">Booking Details</span>
            </div>
            <div class="summary-content">
              <div class="summary-item">
                <span class="label">Space</span>
                <span class="value">{{ data.listing.title }}</span>
              </div>
              <div class="summary-item">
                <span class="label">Date</span>
                <span class="value">{{ bookingForm.value.moveInDate | date:'fullDate' }}</span>
              </div>
              <div class="summary-item" *ngIf="showTimeSlots">
                <span class="label">Slots ({{ selectedSlots.length }})</span>
                <div class="value-list">
                  <span *ngFor="let s of selectedSlots" class="mini-slot">{{ s }}</span>
                </div>
              </div>
            </div>
            <div class="summary-footer">
              <div class="total-line">
                <span class="total-label">Subtotal</span>
                <span class="total-price">{{ totalCalculatedPrice | currency:'INR':'symbol':'1.0-0' }}</span>
              </div>
            </div>
          </div>

          <div class="trust-banner mt-24">
            <mat-icon>verified_user</mat-icon>
            <div>
              <h4>Verified Space</h4>
              <p>Your booking with <strong>{{ data.listing.vendorName }}</strong> is covered by RentSpace protection.</p>
            </div>
          </div>
        </ng-container>
      </mat-dialog-content>

      <mat-dialog-actions align="end" class="dialog-footer">
        <button mat-button (click)="onCancel()" class="btn-cancel">Cancel</button>
        
        <button *ngIf="currentStep === 'select'" mat-flat-button color="primary" class="btn-continue" 
                (click)="goToConfirm()" [disabled]="!isFormValidStep1()">
          Continue <mat-icon>arrow_forward</mat-icon>
        </button>

        <button *ngIf="currentStep === 'confirm'" mat-flat-button color="accent" class="btn-confirm" 
                (click)="onSubmit()" [disabled]="loading">
          <mat-icon *ngIf="!loading">calendar_today</mat-icon>
          {{ loading ? 'Securing Slot...' : 'Confirm Booking' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .booking-dialog-container { background: var(--card-bg) !important; border-radius: 24px; overflow: hidden; }
    .dialog-header { padding: 24px 32px 0; }
    .dialog-header h2 { font-weight: 900; font-size: 1.75rem; color: var(--title-color) !important; margin: 0; }
    .subtitle { color: var(--text-muted) !important; margin-top: 8px; font-size: 1rem; }

    .listing-mini-card { 
      background: var(--bg-color) !important; border-radius: 20px; padding: 20px; 
      display: flex; justify-content: space-between; align-items: center;
      border: 1px solid var(--border-color); margin-top: 24px;
    }
    .card-info h3 { margin: 0; font-weight: 800; color: var(--title-color) !important; font-size: 1.1rem; }
    .location { display: flex; align-items: center; gap: 6px; font-size: 0.9rem; color: var(--text-muted) !important; margin-top: 6px; }
    .location mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--primary-color) !important; }
    .card-price { font-weight: 900; font-size: 1.5rem; color: var(--primary-color) !important; }
    .card-price small { font-size: 0.85rem; color: var(--text-muted) !important; font-weight: 500; }

    .section-label { font-weight: 800; color: var(--text-color) !important; font-size: 1rem; margin-bottom: 16px; display: block; }
    
    /* Aggressive Form Field Styling to fix "Green Block" issue */
    .premium-field ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: var(--input-bg) !important;
      border-radius: 12px !important;
    }
    
    .premium-field ::ng-deep .mat-mdc-form-field-flex {
      padding: 0 16px !important;
      background: var(--input-bg) !important;
      border-radius: 12px !important;
    }

    .premium-field ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      background-color: transparent !important;
      padding-top: 4px !important;
    }

    .premium-field ::ng-deep .mat-mdc-form-field-hint {
      color: var(--text-muted) !important;
      background: transparent !important;
    }

    .premium-field ::ng-deep .mat-mdc-form-field-infix {
      color: var(--text-color) !important;
    }

    .premium-field ::ng-deep input, 
    .premium-field ::ng-deep textarea {
      color: var(--text-color) !important;
      background: transparent !important;
      -webkit-text-fill-color: var(--text-color) !important;
    }

    .premium-field ::ng-deep .mat-mdc-floating-label {
      color: var(--text-muted) !important;
    }

    .premium-field ::ng-deep .mat-mdc-form-field-focus-overlay {
      background-color: transparent !important;
    }

    .fixed-picker-field {  }
    
    .native-date-wrapper { display: flex; flex-direction: column; }
    .native-date-label { font-size: 0.9rem; font-weight: 600; color: var(--text-muted) !important; margin-bottom: 8px; }
    .native-date-input { 
      padding: 16px; border: 1px solid var(--border-color); border-radius: 12px; 
      font-size: 1rem; color: var(--text-color); background: var(--input-bg); 
      outline: none; transition: all 0.2s; font-family: inherit; 
      width: 100%; box-sizing: border-box; cursor: pointer;
    }
    .native-date-input:focus { border-color: var(--primary-color); box-shadow: 0 0 0 2px var(--primary-color); }
    
    .native-date-input::-webkit-calendar-picker-indicator { 
      cursor: pointer; 
      opacity: 1; 
      transition: 0.2s;
      background-color: var(--bg-color);
      border-radius: 6px;
      padding: 6px;
    }
    .native-date-input::-webkit-calendar-picker-indicator:hover { 
      background-color: var(--border-color);
    }
    
    .helper-text-container { margin-top: 6px; display: flex; align-items: center; }
    .calendar-helper-text { font-size: 0.85rem; font-weight: 700; color: var(--success-text) !important; background: var(--success-bg); padding: 6px 16px; border-radius: 20px; border: 1px solid var(--success-bg); display: inline-flex; align-items: center; gap: 4px; }
    
    .native-date-hint { font-size: 0.75rem; color: var(--text-muted) !important; }
    .mt-8 { margin-top: 8px; }

    .selection-status { display: flex; align-items: center; justify-content: space-between; }
    .count-chip { 
      display: flex; align-items: center; gap: 8px; 
      background: var(--bg-color); color: var(--text-color) !important; padding: 6px 14px; 
      border-radius: 30px; font-size: 0.85rem; font-weight: 700;
      transition: all 0.3s ease;
    }
    .count-chip.full { background: var(--success-bg) !important; color: var(--success-text) !important; }
    .count-chip mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .error-msg { color: var(--error-text) !important; font-size: 0.85rem; font-weight: 700; }

    .slots-container { 
      max-height: 280px; overflow-y: auto; padding-right: 8px; margin-top: 12px;
      scrollbar-width: thin; scrollbar-color: var(--border-color) transparent;
    }
    .slots-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    
    .slot-item { 
      padding: 12px 8px; border-radius: 12px; border: 2px solid var(--border-color);
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      cursor: pointer; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      background: var(--card-bg) !important;
    }
    .slot-item .time { font-weight: 700; font-size: 0.85rem; color: var(--text-color) !important; white-space: nowrap; }
    .slot-item .availability { font-size: 0.7rem; color: var(--success-text) !important; font-weight: 800; text-transform: uppercase; }

    .slot-item:hover:not(.disabled) { border-color: var(--primary-color) !important; background: var(--success-bg) !important; transform: scale(1.02); }
    .slot-item.selected { background: var(--success-bg) !important; border-color: var(--primary-color) !important; box-shadow: 0 4px 12px rgba(0,0,0, 0.1); transform: scale(1.02); }
    
    .slot-item.disabled { 
      background: var(--bg-color) !important; 
      border-color: var(--border-color) !important; 
      opacity: 0.8; 
      cursor: not-allowed; 
      position: relative;
    }
    .slot-item.disabled .time { 
      color: var(--text-muted) !important; 
      text-decoration: line-through;
    }
    .slot-item.disabled .availability { 
      color: var(--error-text) !important; 
    }

    .confirmation-summary { 
      background: var(--bg-color) !important; color: var(--text-color) !important; border-radius: 24px; 
      box-shadow: var(--card-shadow); 
      border: 1px solid var(--border-color);
    }
    .badge { background: var(--primary-color) !important; color: white; padding: 5px 12px; border-radius: 100px; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.5px; }
    .summary-content { margin: 24px 0; }
    .summary-item { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
    .summary-item .label { color: var(--text-muted) !important; font-weight: 600; font-size: 0.95rem; }
    .summary-item .value { font-weight: 700; color: var(--title-color) !important; text-align: right; }
    .value-list { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .mini-slot { font-size: 0.9rem; background: var(--card-bg) !important; color: var(--text-color) !important; padding: 2px 10px; border-radius: 6px; border: 1px solid var(--border-color); }

    .summary-footer { border-top: 1px dashed var(--border-color); padding-top: 20px; }
    .total-line { display: flex; justify-content: space-between; align-items: center; }
    .total-label { font-size: 1.25rem; font-weight: 700; color: var(--text-muted) !important; }
    .total-price { font-size: 1.75rem; font-weight: 900; color: var(--primary-color) !important; }

    .trust-banner { display: flex; gap: 16px; padding: 20px; background: var(--success-bg) !important; border-radius: 16px; align-items: flex-start; border: 1px solid var(--success-bg); }
    .trust-banner mat-icon { color: var(--success-text) !important; font-size: 28px; width: 28px; height: 28px; }
    .trust-banner h4 { margin: 0; font-weight: 800; color: var(--success-text) !important; font-size: 1rem; }
    .trust-banner p { margin: 4px 0 0; font-size: 0.85rem; color: var(--text-color) !important; line-height: 1.5; }

    .dialog-footer { padding: 24px 32px 32px !important; gap: 12px; }
    .btn-continue, .btn-confirm { height: 56px !important; border-radius: 16px !important; font-weight: 800 !important; font-size: 1.05rem !important; padding: 0 32px !important; }
    .btn-cancel { font-weight: 700 !important; color: var(--text-muted) !important; }

    .w-100 { width: 100%; }
    .mt-24 { margin-top: 24px; }
    .mb-24 { margin-bottom: 24px; }
    .mb-12 { margin-bottom: 12px; }
    .p-24 { padding: 32px; }
  ` ]
})
export class BookingDialogComponent implements OnInit {
  bookingForm: FormGroup;
  loading = false;
  currentStep: 'select' | 'confirm' = 'select';
  
  minDateStr: string = '';
  maxDateStr: string = '';
  dateHint: string = '';
  showTimeSlots: boolean = false;
  dateError: string | null = null;
  
  timeSlots: string[] = [];
  bookedSlots: any[] = [];
  selectedSlots: string[] = [];
  totalCalculatedPrice = 0;
  slotError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private bookingService: BookingService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<BookingDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { listing: Listing }
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isHourly = this.isHourly();
    const min = new Date(today);
    const max = new Date(today);
    
    if (isHourly) {
      min.setDate(min.getDate() + 1); // Start from tomorrow
      max.setDate(max.getDate() + 7); // Today + 7 days
      this.dateHint = 'Available from tomorrow for the next 7 days';
      this.showTimeSlots = true;
    } else {
      // For property, keep today as min (already set above)
      max.setMonth(max.getMonth() + 6);
      this.dateHint = ''; // Clear hint for properties
      this.showTimeSlots = false;
    }
    
    this.minDateStr = this.formatDate(min);
    this.maxDateStr = this.formatDate(max);

    this.bookingForm = this.fb.group({
      moveInDate: ['', [Validators.required]],
      specialRequests: ['']
    });
    this.totalCalculatedPrice = data.listing.basePrice + data.listing.depositAmount;
    this.generateTimeSlots();
  }

  ngOnInit() {}

  private generateTimeSlots() {
    const slots = [];
    for (let i = 0; i < 24; i++) {
      const startHour = i.toString().padStart(2, '0');
      const endI = (i + 1) % 24;
      const endHour = endI.toString().padStart(2, '0');
      slots.push(`${startHour}:00 - ${endHour}:00`);
    }
    this.timeSlots = slots;
  }

  isHourly(): boolean {
    return this.data.listing.pricingUnit?.toLowerCase() === 'hour';
  }

  onDateInputClick(event: any) {
    if (event.target.showPicker) {
      try {
        event.target.showPicker();
      } catch (e) {
        console.error('showPicker not supported or failed', e);
      }
    }
  }

  onDateChange() {
    this.selectedSlots = [];
    this.slotError = null;
    this.dateError = null;
    const date = this.bookingForm.get('moveInDate')?.value;
    
    if (date) {
      if (date < this.minDateStr || date > this.maxDateStr) {
        this.bookingForm.get('moveInDate')?.setValue('');
        const rangeText = this.isHourly() ? 'tomorrow to the next 7 days' : `today to ${this.dateHint.replace('Available for ', '')}`;
        this.dateError = `Please select a valid date (${rangeText}).`;
        return;
      }
      
      if (this.showTimeSlots) {
        const dateStr = this.formatDate(date);
        this.bookingService.getBookedSlots(this.data.listing.id, dateStr).subscribe({
          next: (slots: any[]) => {
            this.bookedSlots = slots;
          },
          error: () => {
            this.snackBar.open('Failed to load available slots', 'Close', { duration: 3000 });
          }
        });
      }
    }
  }

  private formatDate(date: any): string {
    // If it's already a YYYY-MM-DD string from the input, return it directly
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return date;
    }
    
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
  }

  isSlotBooked(slot: string): boolean {
    const date = this.bookingForm.get('moveInDate')?.value;
    if (!this.bookedSlots.length || !date) return false;
    
    // Parse the 24-hour slot format (e.g., "22:00 - 23:00")
    const [startSlot] = slot.split(' - ');
    
    // Consistent local time generation
    const [hours, minutes] = startSlot.split(':').map(Number);

    const dateStr = this.formatDate(date);
    // Create local Date object for the slot start
    const slotStartDate = new Date(`${dateStr}T${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`);
    const slotStartTime = slotStartDate.getTime();

    return this.bookedSlots.some(booked => {
      const bookedStart = new Date(booked.moveInDate).getTime();
      const bookedEnd = booked.moveOutDate ? new Date(booked.moveOutDate).getTime() : bookedStart;
      
      // Check if the slot start falls within the booked range
      return slotStartTime >= bookedStart && slotStartTime < bookedEnd;
    });
  }

  handleSlotClick(slot: string) {
    if (this.isSlotBooked(slot)) {
      const time = slot.split(' - ')[0];
      this.snackBar.open(`The ${time} slot is already booked! Please choose a different time.`, 'Close', { 
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }
    this.selectSlot(slot);
  }

  selectSlot(slot: string) {
    this.slotError = null;
    const index = this.selectedSlots.indexOf(slot);
    
    if (index > -1) {
      this.selectedSlots.splice(index, 1);
    } else {
      if (this.selectedSlots.length >= 2) {
        this.slotError = 'You can select maximum 2 slots only.';
        return;
      }
      this.selectedSlots.push(slot);
      
      // Keep selected slots sorted by time
      this.selectedSlots.sort((a, b) => {
        const timeA = a.split(' - ')[0];
        const timeB = b.split(' - ')[0];
        return timeA.localeCompare(timeB);
      });
    }
  }

  isSelected(slot: string): boolean {
    return this.selectedSlots.includes(slot);
  }

  isFormValidStep1(): boolean {
    const dateValid = this.bookingForm.get('moveInDate')?.valid && !this.dateError;
    if (this.showTimeSlots) {
      return !!(dateValid && this.selectedSlots.length > 0);
    }
    return !!dateValid;
  }

  goToConfirm() {
    if (!this.isFormValidStep1()) return;
    
    if (this.showTimeSlots) {
      this.totalCalculatedPrice = this.data.listing.basePrice * this.selectedSlots.length; 
    } else {
      // For daily/monthly bookings, price is basePrice + deposit
      this.totalCalculatedPrice = this.data.listing.basePrice + this.data.listing.depositAmount;
    }
    
    this.currentStep = 'confirm';
  }

  onCancel() {
    this.dialogRef.close();
  }

  private parseSlotDates(dateValue: string, slots: string[]) {
    if (slots.length === 0) return null;
    
    const dateStr = this.formatDate(new Date(dateValue));
    
    const sorted = [...slots].sort((a, b) => {
      const timeA = a.split(' - ')[0];
      const timeB = b.split(' - ')[0];
      return timeA.localeCompare(timeB);
    });

    const startPart = sorted[0].split(' - ')[0];
    const endPart = sorted[sorted.length - 1].split(' - ')[1];
    
    const isNextDayEnd = endPart === '00:00';
    
    const start = new Date(`${dateStr}T${startPart}:00`);
    let end = new Date(`${dateStr}T${endPart}:00`);
    
    if (isNextDayEnd) {
      end = new Date(`${dateStr}T00:00:00`);
      end.setDate(end.getDate() + 1);
    }
    
    return { start, end };
  }

  onSubmit() {
    this.loading = true;
    
    const dateValue = this.bookingForm.value.moveInDate;
    let moveIn: Date = new Date(dateValue);
    let moveOut: Date | undefined;

    if (this.showTimeSlots && this.selectedSlots.length > 0) {
      const dates = this.parseSlotDates(dateValue, this.selectedSlots);
      if (dates) {
        moveIn = dates.start;
        moveOut = dates.end;
      }
    } else {
      // For property bookings, the booking is for the whole day or until manually ended
      // We set moveOut to the end of the day to signify a 1-day/period minimum
      moveOut = new Date(moveIn);
      moveOut.setHours(23, 59, 59, 999);
    }

    // Helper to extract local date without UTC conversion
    const toLocalISOString = (d: Date) => {
      const pad = (n: number) => n.toString().padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    };

    const payload = {
      listingId: this.data.listing.id,
      moveInDate: toLocalISOString(moveIn),
      moveOutDate: moveOut ? toLocalISOString(moveOut) : null,
      specialRequests: this.bookingForm.value.specialRequests
    };

    console.log('Sending Payload:', payload);

    this.bookingService.createBooking(payload).subscribe({
      next: () => {
        this.snackBar.open('Booking confirmed successfully!', 'Close', { duration: 3000 });
        this.dialogRef.close(true);
      },
      error: (err: any) => {
        const errorMsg = typeof err === 'string' ? err : err?.error?.message || 'Failed to confirm booking';
        
        // Hide "7 days" validation toast for Property listings
        const isDateError = errorMsg.toLowerCase().includes('7 days');
        if (!this.showTimeSlots && isDateError) {
          console.warn('Suppressed backend validation message for property:', errorMsg);
        } else {
          this.snackBar.open(errorMsg, 'Close', { duration: 5000 });
        }
        
        this.loading = false;
      }
    });
  }
}

