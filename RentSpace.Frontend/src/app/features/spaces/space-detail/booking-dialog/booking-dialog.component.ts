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
    .booking-dialog-container { background: #ffffff !important; border-radius: 24px; overflow: hidden; }
    .dialog-header { padding: 24px 32px 0; }
    .dialog-header h2 { font-weight: 900; font-size: 1.75rem; color: #0f172a !important; margin: 0; }
    .subtitle { color: #64748b !important; margin-top: 8px; font-size: 1rem; }

    .listing-mini-card { 
      background: #f8fafc !important; border-radius: 20px; padding: 20px; 
      display: flex; justify-content: space-between; align-items: center;
      border: 1px solid #f1f5f9; margin-top: 24px;
    }
    .card-info h3 { margin: 0; font-weight: 800; color: #1e293b !important; font-size: 1.1rem; }
    .location { display: flex; align-items: center; gap: 6px; font-size: 0.9rem; color: #64748b !important; margin-top: 6px; }
    .location mat-icon { font-size: 18px; width: 18px; height: 18px; color: #166534 !important; }
    .card-price { font-weight: 900; font-size: 1.5rem; color: #166534 !important; }
    .card-price small { font-size: 0.85rem; color: #64748b !important; font-weight: 500; }

    .section-label { font-weight: 800; color: #334155 !important; font-size: 1rem; margin-bottom: 16px; display: block; }
    
    /* Aggressive Form Field Styling to fix "Green Block" issue */
    .premium-field ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: #ffffff !important;
      border-radius: 12px !important;
    }
    
    .premium-field ::ng-deep .mat-mdc-form-field-flex {
      padding: 0 16px !important;
      background: #ffffff !important;
      border-radius: 12px !important;
    }

    .premium-field ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      background-color: transparent !important;
      padding-top: 4px !important;
    }

    .premium-field ::ng-deep .mat-mdc-form-field-hint {
      color: #64748b !important;
      background: transparent !important;
    }

    .premium-field ::ng-deep .mat-mdc-form-field-infix {
      color: #1e293b !important;
    }

    .premium-field ::ng-deep input, 
    .premium-field ::ng-deep textarea {
      color: #1e293b !important;
      background: transparent !important;
      -webkit-text-fill-color: #1e293b !important;
    }

    .premium-field ::ng-deep .mat-mdc-floating-label {
      color: #64748b !important;
    }

    .premium-field ::ng-deep .mat-mdc-form-field-focus-overlay {
      background-color: transparent !important;
    }

    .fixed-picker-field {  }
    
    .native-date-wrapper { display: flex; flex-direction: column; }
    .native-date-label { font-size: 0.9rem; font-weight: 600; color: #64748b !important; margin-bottom: 8px; }
    .native-date-input { 
      padding: 16px; border: 1px solid #166534; border-radius: 12px; 
      font-size: 1rem; color: #1e293b; background: #ffffff; 
      outline: none; transition: all 0.2s; font-family: inherit; 
      width: 100%; box-sizing: border-box; cursor: pointer;
      box-shadow: 0 0 0 4px #eefdf4;
    }
    .native-date-input:focus { box-shadow: 0 0 0 4px #dcfce7; }
    
    @keyframes pulseGlow {
      0% { box-shadow: 0 0 0 0 rgba(22, 101, 52, 0.4); background-color: #dcfce7; }
      70% { box-shadow: 0 0 0 6px rgba(22, 101, 52, 0); background-color: #bbf7d0; }
      100% { box-shadow: 0 0 0 0 rgba(22, 101, 52, 0); background-color: #dcfce7; }
    }

    .native-date-input::-webkit-calendar-picker-indicator { 
      cursor: pointer; 
      opacity: 1; 
      transition: 0.2s;
      background-color: #dcfce7;
      border-radius: 6px;
      padding: 6px;
      animation: pulseGlow 2s infinite;
    }
    .native-date-input::-webkit-calendar-picker-indicator:hover { 
      background-color: #86efac;
      animation: none;
    }
    
    .helper-text-container { margin-top: 6px; display: flex; align-items: center; }
    .calendar-helper-text { font-size: 0.85rem; font-weight: 700; color: #14532d !important; background: #eefdf4; padding: 6px 16px; border-radius: 20px; border: 1px solid #eefdf4; display: inline-flex; align-items: center; gap: 4px; }
    
    .native-date-hint { font-size: 0.75rem; color: #64748b !important; }
    .mt-8 { margin-top: 8px; }

    .selection-status { display: flex; align-items: center; justify-content: space-between; }
    .count-chip { 
      display: flex; align-items: center; gap: 8px; 
      background: #f1f5f9; color: #475569 !important; padding: 6px 14px; 
      border-radius: 30px; font-size: 0.85rem; font-weight: 700;
      transition: all 0.3s ease;
    }
    .count-chip.full { background: #dcfce7 !important; color: #15803d !important; }
    .count-chip mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .error-msg { color: #dc2626 !important; font-size: 0.85rem; font-weight: 700; }

    .slots-container { 
      max-height: 280px; overflow-y: auto; padding-right: 8px; margin-top: 12px;
      scrollbar-width: thin; scrollbar-color: #cbd5e1 transparent;
    }
    .slots-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    
    .slot-item { 
      padding: 12px 8px; border-radius: 12px; border: 2px solid #f1f5f9;
      display: flex; flex-direction: column; align-items: center; gap: 4px;
      cursor: pointer; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      background: white !important;
    }
    .slot-item .time { font-weight: 700; font-size: 0.85rem; color: #1e293b !important; white-space: nowrap; }
    .slot-item .availability { font-size: 0.7rem; color: #22c55e !important; font-weight: 800; text-transform: uppercase; }

    .slot-item:hover:not(.disabled) { border-color: #166534 !important; background: #f0fdf4 !important; transform: scale(1.02); }
    .slot-item.selected { background: #f0fdf4 !important; border-color: #166534 !important; box-shadow: 0 4px 12px rgba(22, 101, 52, 0.1); transform: scale(1.02); }
    
    .slot-item.disabled { 
      background: #f1f5f9 !important; 
      border-color: #e2e8f0 !important; 
      opacity: 0.8; 
      cursor: not-allowed; 
      position: relative;
    }
    .slot-item.disabled .time { 
      color: #94a3b8 !important; 
      text-decoration: line-through;
    }
    .slot-item.disabled .availability { 
      color: #dc2626 !important; 
    }

    .confirmation-summary { 
      background: #0f172a !important; color: white !important; border-radius: 24px; 
      box-shadow: 0 20px 40px rgba(15, 23, 42, 0.15); 
    }
    .badge { background: #1e293b !important; padding: 5px 12px; border-radius: 100px; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.5px; }
    .summary-content { margin: 24px 0; }
    .summary-item { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
    .summary-item .label { color: #94a3b8 !important; font-weight: 600; font-size: 0.95rem; }
    .summary-item .value { font-weight: 700; color: #f8fafc !important; text-align: right; }
    .value-list { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .mini-slot { font-size: 0.9rem; background: #334155 !important; padding: 2px 10px; border-radius: 6px; }

    .summary-footer { border-top: 1px dashed #334155; padding-top: 20px; }
    .total-line { display: flex; justify-content: space-between; align-items: center; }
    .total-label { font-size: 1.25rem; font-weight: 700; color: #94a3b8 !important; }
    .total-price { font-size: 1.75rem; font-weight: 900; color: #a3e635 !important; }

    .trust-banner { display: flex; gap: 16px; padding: 20px; background: #f0fdf4 !important; border-radius: 16px; align-items: flex-start; border: 1px solid #dcfce7; }
    .trust-banner mat-icon { color: #166534 !important; font-size: 28px; width: 28px; height: 28px; }
    .trust-banner h4 { margin: 0; font-weight: 800; color: #166534 !important; font-size: 1rem; }
    .trust-banner p { margin: 4px 0 0; font-size: 0.85rem; color: #14532d !important; line-height: 1.5; }

    .dialog-footer { padding: 24px 32px 32px !important; gap: 12px; }
    .btn-continue, .btn-confirm { height: 56px !important; border-radius: 16px !important; font-weight: 800 !important; font-size: 1.05rem !important; padding: 0 32px !important; }
    .btn-cancel { font-weight: 700 !important; color: #64748b !important; }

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
      const startHourNum = i === 12 ? 12 : i % 12 || 12;
      const startAmPm = i < 12 ? 'AM' : 'PM';
      
      const nextI = (i + 1) % 24;
      const endHourNum = nextI === 12 ? 12 : nextI % 12 || 12;
      const endAmPm = nextI < 12 || nextI === 0 ? 'AM' : 'PM';
      
      const displayEndAmPm = i === 23 ? 'AM' : endAmPm;
      const displayEndHour = i === 23 ? 12 : endHourNum;

      slots.push(`${startHourNum}:00 ${startAmPm} - ${displayEndHour}:00 ${displayEndAmPm}`);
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
    
    // Parse the slot format (e.g., "12:00 AM - 1:00 AM")
    const [startSlot] = slot.split(' - ');
    
    // Consistent local time generation
    const [time, ampm] = startSlot.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;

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
        const timeA = new Date(`2000-01-01 ${a.split(' - ')[0]}`).getTime();
        const timeB = new Date(`2000-01-01 ${b.split(' - ')[0]}`).getTime();
        return timeA - timeB;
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
      const timeA = new Date(`2000-01-01 ${a.split(' - ')[0]}`).getTime();
      const timeB = new Date(`2000-01-01 ${b.split(' - ')[0]}`).getTime();
      return timeA - timeB;
    });

    const startPart = sorted[0].split(' - ')[0];
    const endPart = sorted[sorted.length - 1].split(' - ')[1];
    
    const isNextDayEnd = endPart === '12:00 AM' && sorted[sorted.length - 1].includes('11:00 PM');
    
    const start = new Date(`${dateStr} ${startPart}`);
    let end = new Date(`${dateStr} ${endPart}`);
    
    if (isNextDayEnd) {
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

    const payload = {
      listingId: this.data.listing.id,
      moveInDate: moveIn.toISOString(),
      moveOutDate: moveOut ? moveOut.toISOString() : null,
      specialRequests: this.bookingForm.value.specialRequests
    };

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

