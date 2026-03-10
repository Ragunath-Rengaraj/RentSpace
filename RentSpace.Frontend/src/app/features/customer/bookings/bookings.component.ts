import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { BookingService } from '../../../core/services/booking.service';
import { Booking } from '../../../core/models';

@Component({
  selector: 'app-customer-bookings',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule, MatChipsModule],
  template: `
    <div class="bookings-page container section-padding">
      <div class="header mb-20 animate-fade-in">
        <h1>My Bookings</h1>
        <p>Manage your rental history and active requests.</p>
      </div>

      <mat-card class="premium-card animate-fade-in">
        <mat-card-content>
          <table mat-table [dataSource]="bookings" class="w-100" *ngIf="bookings.length > 0; else noBookings">
            <ng-container matColumnDef="space">
              <th mat-header-cell *matHeaderCellDef>Property</th>
              <td mat-cell *matCellDef="let b">
                <strong>{{ b.spaceTitle }}</strong><br>
                <small>{{ b.spaceCity }}</small>
              </td>
            </ng-container>

            <ng-container matColumnDef="dates">
              <th mat-header-cell *matHeaderCellDef>Dates</th>
              <td mat-cell *matCellDef="let b">
                In: {{ b.moveInDate | date:'mediumDate' }}<br>
                Out: {{ b.moveOutDate ? (b.moveOutDate | date:'mediumDate') : 'Open' }}
              </td>
            </ng-container>

            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef>Total Paid</th>
              <td mat-cell *matCellDef="let b">USD {{ b.totalAmount }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let b">
                <mat-chip-listbox>
                  <mat-chip [ngClass]="b.status">{{ b.status }}</mat-chip>
                </mat-chip-listbox>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let b">
                <button mat-icon-button color="primary" [routerLink]="['/spaces', b.spaceId]"><mat-icon>visibility</mat-icon></button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <ng-template #noBookings>
            <div class="empty-state text-center p-40">
              <mat-icon>history</mat-icon>
              <p>No bookings found.</p>
              <a mat-flat-button color="primary" routerLink="/spaces">Browse Spaces</a>
            </div>
          </ng-template>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .w-100 { width: 100%; }
    .mat-chip { font-weight: 600; text-transform: uppercase; font-size: 0.75rem; 
       &.Confirmed { background: #e8f5e9; color: #2e7d32; }
       &.Pending { background: #fff3e0; color: #ef6c00; }
       &.Cancelled { background: #ffebee; color: #c62828; }
    }
  `]
})
export class BookingsComponent implements OnInit {
  private bookingService = inject(BookingService);

  bookings: Booking[] = [];
  displayedColumns: string[] = ['space', 'dates', 'amount', 'status', 'actions'];

  ngOnInit() {
    this.bookingService.getMyBookings().subscribe(data => this.bookings = data);
  }
}
