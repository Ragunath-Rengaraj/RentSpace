import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-admin-bookings',
    standalone: true,
    imports: [
        CommonModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatSnackBarModule,
        MatProgressSpinnerModule
    ],
    providers: [DatePipe],
    template: `
    <div class="admin-page-container">
      <div class="page-header">
        <h1>Manage Bookings</h1>
        <p>View all bookings or cancel them if needed.</p>
      </div>

      <div class="content-body" *ngIf="!loading; else spinner">
        <table mat-table [dataSource]="bookings" class="mat-elevation-z8 custom-table">
          
          <!-- ID Column -->
          <ng-container matColumnDef="bookingId">
            <th mat-header-cell *matHeaderCellDef> ID </th>
            <td mat-cell *matCellDef="let booking"> {{booking.bookingId}} </td>
          </ng-container>

          <!-- Customer Column -->
          <ng-container matColumnDef="customer">
            <th mat-header-cell *matHeaderCellDef> Customer </th>
            <td mat-cell *matCellDef="let booking">
              <div>{{booking.customerName}}</div>
              <div class="text-sm text-gray">{{booking.customerEmail}}</div>
            </td>
          </ng-container>

          <!-- Property Column -->
          <ng-container matColumnDef="property">
            <th mat-header-cell *matHeaderCellDef> Property </th>
            <td mat-cell *matCellDef="let booking"> {{booking.propertyName}} </td>
          </ng-container>

          <!-- Move-in Date Column -->
          <ng-container matColumnDef="moveInDate">
            <th mat-header-cell *matHeaderCellDef> Move-in Date </th>
            <td mat-cell *matCellDef="let booking"> {{booking.moveInDate | date:'mediumDate'}} </td>
          </ng-container>

          <!-- Status Column -->
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let booking">
              <span class="status-badge" [ngClass]="booking.status.toLowerCase()">{{booking.status}}</span>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef> Actions </th>
            <td mat-cell *matCellDef="let booking">
              <button mat-icon-button color="warn" (click)="cancelBooking(booking.bookingId)" matTooltip="Cancel Booking" [disabled]="booking.status === 'Cancelled'">
                <mat-icon>cancel</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-cell" colspan="6">No bookings found.</td>
          </tr>
        </table>
      </div>

      <ng-template #spinner>
        <div class="loading-spinner">
          <mat-spinner diameter="50"></mat-spinner>
        </div>
      </ng-template>
    </div>
  `,
    styles: [`
    .admin-page-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .page-header {
      margin-bottom: 32px;
      h1 { margin: 0; font-size: 2rem; color: #333; }
      p { margin: 0; color: #666; font-size: 1.1rem; }
    }
    .custom-table {
      width: 100%;
      border-radius: 8px;
      overflow: hidden;
    }
    .text-sm { font-size: 0.8rem; }
    .text-gray { color: #666; }
    
    .status-badge {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 0.85rem;
      font-weight: 500;
      &.confirmed { background: #E8F5E9; color: #388E3C; }
      &.pending { background: #FFF3E0; color: #F57C00; }
      &.cancelled { background: #FFEBEE; color: #D32F2F; }
      &.completed { background: #E3F2FD; color: #1976D2; }
    }
    .loading-spinner {
      display: flex;
      justify-content: center;
      padding: 48px;
    }
    .empty-cell {
      text-align: center;
      padding: 24px;
      color: #666;
      font-style: italic;
    }
  `]
})
export class AdminBookingsComponent implements OnInit {
    displayedColumns: string[] = ['bookingId', 'customer', 'property', 'moveInDate', 'status', 'actions'];
    bookings: any[] = [];
    loading = true;

    constructor(private http: HttpClient, private snackBar: MatSnackBar) { }

    ngOnInit() {
        this.loadBookings();
    }

    loadBookings() {
        this.loading = true;
        this.http.get<any[]>(`${environment.apiUrl}/admin/bookings`).subscribe({
            next: (data) => {
                this.bookings = data;
                this.loading = false;
            },
            error: (err) => {
                console.error('Failed to load bookings', err);
                this.snackBar.open('Failed to load bookings', 'Close', { duration: 3000 });
                this.loading = false;
            }
        });
    }

    cancelBooking(id: number) {
        if (confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
            this.http.delete(`${environment.apiUrl}/admin/bookings/${id}`).subscribe({
                next: () => {
                    this.snackBar.open('Booking cancelled successfully', 'Close', { duration: 3000 });
                    // Optionally remove it from the list or update its status locally
                    const booking = this.bookings.find(b => b.bookingId === id);
                    if (booking) {
                        booking.status = 'Cancelled';
                        this.bookings = [...this.bookings];
                    }
                },
                error: (err) => {
                    console.error('Failed to cancel booking', err);
                    this.snackBar.open('Failed to cancel booking', 'Close', { duration: 3000 });
                }
            });
        }
    }
}
