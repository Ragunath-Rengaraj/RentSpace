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
              <td mat-cell *matCellDef="let b">{{ b.spaceTitle }}<br><small>{{ b.spaceCity }}</small></td>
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
                In: {{ b.moveInDate | date:'mediumDate' }}<br>
                Out: {{ b.moveOutDate ? (b.moveOutDate | date:'mediumDate') : 'Open' }}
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
  `]
})
export class VendorBookingsComponent implements OnInit {
  private svc = inject(BookingService);
  private snk = inject(MatSnackBar);

  public bookings: Booking[] = [];
  public statuses: BookingStatus[] = [
    BookingStatus.Pending,
    BookingStatus.Confirmed,
    BookingStatus.Cancelled,
    BookingStatus.Completed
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
}
