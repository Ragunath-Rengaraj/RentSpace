import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BookingService } from '../../../core/services/booking.service';
import { Booking, BookingStatus } from '../../../core/models';

@Component({
  selector: 'app-customer-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule, MatChipsModule, MatSnackBarModule],
  template: `
    <div class="bookings-page">
      <div class="container section-padding">
        <div class="header mb-30 animate-fade-in">
          <h1 class="page-title">My Bookings</h1>
          <p class="page-subtitle">Manage your rental history and active requests.</p>
        </div>

        <mat-card class="premium-card animate-fade-in">
          <mat-card-content>
            <div class="table-container">
              <table mat-table [dataSource]="bookings" class="bookings-table" *ngIf="bookings.length > 0; else noBookings">
                
                <!-- Property Column -->
                <ng-container matColumnDef="space">
                  <th mat-header-cell *matHeaderCellDef>Property</th>
                  <td mat-cell *matCellDef="let b">
                    <div class="property-cell">
                      <span class="property-title">{{ b.listingTitle }}</span>
                      <span class="property-city">{{ b.listingCity }}</span>
                    </div>
                  </td>
                </ng-container>

                <!-- Dates Column -->
                <ng-container matColumnDef="dates">
                  <th mat-header-cell *matHeaderCellDef>Dates & Time</th>
                  <td mat-cell *matCellDef="let b">
                    <div class="date-cell" *ngIf="isHourly(b); else dailyDate">
                      <span class="date-item">📅 {{ b.moveInDate | date:'dd-MMM-yyyy' }}</span>
                      <span class="time-item">🕐 {{ b.moveInDate | date:'hh:mm a' }} – {{ b.moveOutDate | date:'hh:mm a' }}</span>
                    </div>
                    <ng-template #dailyDate>
                      <div class="date-cell">
                        <span class="date-item"><strong>In:</strong> {{ b.moveInDate | date:'dd-MMM-yyyy' }}</span>
                      </div>
                    </ng-template>
                  </td>
                </ng-container>

                <!-- Status Column -->
                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Status</th>
                  <td mat-cell *matCellDef="let b">
                    <span class="status-badge" [ngClass]="b.status.toLowerCase()">
                      {{ b.status }}
                    </span>
                  </td>
                </ng-container>

                <!-- Actions Column -->
                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Actions</th>
                  <td mat-cell *matCellDef="let b">
                    <div class="action-buttons">
                      <button mat-icon-button class="cancel-btn" *ngIf="canCancel(b)" (click)="onCancelBooking(b.bookingId)" matTooltip="Cancel Booking">
                        <mat-icon>cancel</mat-icon>
                      </button>
                      <button mat-icon-button class="delete-btn" (click)="onDeleteBooking(b.bookingId)" matTooltip="Delete History">
                        <mat-icon>delete_outline</mat-icon>
                      </button>
                    </div>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="booking-row"></tr>
              </table>
            </div>

            <ng-template #noBookings>
              <div class="empty-state">
                <div class="empty-icon-circle">
                  <mat-icon>calendar_today</mat-icon>
                </div>
                <h3>No Bookings Yet</h3>
                <p>You haven't made any bookings. Start exploring amazing spaces today!</p>
                <a mat-flat-button class="browse-btn" routerLink="/spaces">
                  Browse Available Spaces
                </a>
              </div>
            </ng-template>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .bookings-page { 
      min-height: calc(100vh - 80px); 
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); 
    }
    
    .page-title { font-size: 2rem; font-weight: 800; color: #1e293b; margin-bottom: 4px; }
    .page-subtitle { color: #64748b; font-size: 1rem; }
    
    .premium-card { 
      border-radius: 20px !important; 
      border: none !important; 
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05) !important;
      overflow: hidden;
      padding: 0 !important;
    }

    .table-container { overflow-x: auto; }
    .bookings-table { width: 100%; }

    /* Table Styling */
    th.mat-mdc-header-cell {
      background: #f8fafc;
      color: #64748b;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 0.75rem;
      letter-spacing: 0.05em;
      padding: 20px !important;
      border-bottom: 1px solid #e2e8f0;
    }

    td.mat-mdc-cell {
      padding: 20px !important;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
      transition: background 0.2s;
    }

    .booking-row:hover td.mat-mdc-cell {
      background: #fdfdfd;
    }

    /* Cell Content */
    .property-cell { display: flex; flex-direction: column; gap: 4px; }
    .property-title { font-weight: 700; color: #1e293b; font-size: 1rem; }
    .property-city { color: #94a3b8; font-size: 0.85rem; font-weight: 500; }

    .date-cell { display: flex; flex-direction: column; gap: 6px; }
    .date-item { font-weight: 600; color: #334155; font-size: 0.9rem; }
    .time-item { font-weight: 500; color: #64748b; font-size: 0.85rem; }

    /* Status Badges */
    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 6px 14px;
      border-radius: 10px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    .status-badge.pending { background: #fff7ed; color: #ea580c; border: 1px solid #ffedd5; }
    .status-badge.confirmed { background: #f0fdf4; color: #166534; border: 1px solid #dcfce7; }
    .status-badge.cancelled { background: #fef2f2; color: #991b1b; border: 1px solid #fee2e2; }
    .status-badge.completed { background: #f0f9ff; color: #075985; border: 1px solid #e0f2fe; }

    .action-buttons { display: flex; gap: 4px; }
    .cancel-btn { color: #94a3b8 !important; &:hover { color: #ea580c !important; background: #fff7ed; } }
    .delete-btn { color: #94a3b8 !important; &:hover { color: #ef4444 !important; background: #fef2f2; } }

    /* Empty State */
    .empty-state {
      padding: 80px 20px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }
    .empty-icon-circle {
      width: 72px; height: 72px; background: #f1f5f9; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 32px; width: 32px; height: 32px; color: #94a3b8; }
    }
    .empty-state h3 { margin: 0; font-size: 1.5rem; font-weight: 800; color: #1e293b; }
    .empty-state p { margin: 0; color: #64748b; max-width: 300px; line-height: 1.5; }
    .browse-btn { 
      margin-top: 10px; height: 50px; border-radius: 14px; background: #166534 !important; 
      font-weight: 700; padding: 0 30px;
    }
  `]
})
export class BookingsComponent implements OnInit {
  private bookingService = inject(BookingService);
  private snackBar = inject(MatSnackBar);

  bookings: Booking[] = [];
  displayedColumns: string[] = ['space', 'dates', 'status', 'actions'];

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    this.bookingService.getMyBookings().subscribe(data => this.bookings = data);
  }

  isHourly(booking: Booking): boolean {
    return booking.pricingUnit?.toLowerCase() === 'hour';
  }

  canCancel(booking: Booking): boolean {
    return booking.status === BookingStatus.Pending || booking.status === BookingStatus.Confirmed;
  }

  onCancelBooking(id: number) {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.bookingService.updateBookingStatus(id, BookingStatus.Cancelled).subscribe({
        next: () => {
          this.snackBar.open('Booking cancelled successfully', 'Close', { duration: 3000 });
          this.loadBookings();
        },
        error: (err) => {
          this.snackBar.open(err.error?.message || 'Failed to cancel booking', 'Close', { duration: 3000 });
        }
      });
    }
  }

  onDeleteBooking(id: number) {
    if (confirm('Are you sure you want to delete this booking from your history? This action cannot be undone.')) {
      this.bookingService.deleteBooking(id).subscribe({
        next: () => {
          this.snackBar.open('Booking deleted successfully', 'Close', { duration: 3000 });
          this.loadBookings();
        },
        error: (err) => {
          this.snackBar.open(err.error?.message || 'Failed to delete booking', 'Close', { duration: 3000 });
        }
      });
    }
  }
}
