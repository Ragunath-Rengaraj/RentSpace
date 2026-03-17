import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BookingService } from '../../../core/services/booking.service';
import { Booking, BookingStatus } from '../../../core/models';

@Component({
  selector: 'app-vendor-bookings',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatSnackBarModule
  ],
  template: `
    <div class="container section-padding">
      <div class="header mb-20">
         <h1>Property Bookings</h1>
         <p>Manage incoming requests and active leases.</p>
      </div>

      <mat-card class="premium-card">
        <mat-card-content>
          <table mat-table [dataSource]="bookings" class="w-100" *ngIf="bookings.length > 0; else noBookings">
            <ng-container matColumnDef="space">
              <th mat-header-cell *matHeaderCellDef>Property</th>
              <td mat-cell *matCellDef="let b">{{ b.listingTitle }}<br><small>{{ b.listingCity }}</small></td>
            </ng-container>

            <ng-container matColumnDef="customer">
              <th mat-header-cell *matHeaderCellDef>Customer</th>
              <td mat-cell *matCellDef="let b">
                <strong>{{ b.customerName }}</strong><br>
                <small>{{ b.customerPhone }}</small>
              </td>
            </ng-container>

            <ng-container matColumnDef="dates">
              <th mat-header-cell *matHeaderCellDef>Lease Dates</th>
              <td mat-cell *matCellDef="let b">
                <div class="date-info">
                  <div class="date-row">
                    <mat-icon class="inline-icon">calendar_today</mat-icon>
                    <span>{{ b.moveInDate | date:'dd-MMM-yyyy' }}</span>
                  </div>
                  <div class="time-row" *ngIf="isHourly(b)">
                    <mat-icon class="inline-icon">schedule</mat-icon>
                    <span>{{ b.moveInDate | date:'hh:mm a' }} – {{ b.moveOutDate | date:'hh:mm a' }}</span>
                  </div>
                  <div class="range-row" *ngIf="!isHourly(b)">
                    <small class="text-muted">In: {{ b.moveInDate | date:'shortDate' }}</small><br>
                    <small class="text-muted">Out: {{ b.moveOutDate ? (b.moveOutDate | date:'shortDate') : 'Open' }}</small>
                  </div>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let b">
                <mat-form-field appearance="fill" class="status-select">
                  <mat-select [value]="b.status" (selectionChange)="onStatusChange(b.bookingId, $any($event).value)">
                    <mat-option *ngFor="let s of statuses" [value]="s">{{ s }}</mat-option>
                  </mat-select>
                </mat-form-field>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <ng-template #noBookings>
             <div class="empty-state">
                <p>No bookings found for your properties.</p>
             </div>
          </ng-template>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .w-100 { width: 100%; }
    .status-select { width: 140px; font-size: 0.85rem; }
    .empty-state { text-align: center; padding: 40px; color: #6c757d; }
    
    .date-info { 
      display: flex; 
      flex-direction: column; 
      gap: 4px; 
      padding: 8px 0;
    }
    .date-row, .time-row { 
      display: flex; 
      align-items: center; 
      gap: 8px; 
      font-weight: 500;
      color: #1e293b;
    }
    .time-row { color: var(--primary-color); }
    .inline-icon { 
      font-size: 18px; 
      width: 18px; 
      height: 18px; 
      color: #64748b; 
    }
    .text-muted { color: #64748b; }
  `]
})
export class VendorBookingsComponent implements OnInit {
  private svc = inject(BookingService);
  private snk = inject(MatSnackBar);

  public bookings: Booking[] = [];
  public statuses: BookingStatus[] = [
    BookingStatus.Confirmed,
    BookingStatus.Cancelled
  ];
  public displayedColumns: string[] = ['space', 'customer', 'dates', 'status'];

  ngOnInit(): void {
    this.loadBookings();
  }

  public loadBookings(): void {
    this.svc.getVendorBookings().subscribe((res: Booking[]) => {
      this.bookings = res;
    });
  }

  public onStatusChange(id: number, val: any): void {
    this.svc.updateBookingStatus(id, val as BookingStatus).subscribe(() => {
      this.snk.open('Status updated', 'Close', { duration: 2000 });
      this.loadBookings();
    });
  }

  public isHourly(b: Booking): boolean {
    if (!b.moveInDate || !b.moveOutDate) return false;
    const start = new Date(b.moveInDate);
    const end = new Date(b.moveOutDate);
    
    // Check if it's the same day and short duration (heuristic for hourly)
    // Or if the duration is not exactly multiples of 24h
    const durationMs = end.getTime() - start.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);
    
    return durationHours < 24 && start.toDateString() === end.toDateString();
  }
}
