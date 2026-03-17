import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-admin-properties',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  providers: [CurrencyPipe, DatePipe],
  template: `
    <div class="admin-page-container">
      <div class="page-header">
        <h1>Manage Listings</h1>
        <p>View all rentals and manage them.</p>
      </div>

      <div class="content-body" *ngIf="!loading; else spinner">
        <table mat-table [dataSource]="listings" class="mat-elevation-z8 custom-table">
          
          <!-- ID Column -->
          <ng-container matColumnDef="listingId">
            <th mat-header-cell *matHeaderCellDef> ID </th>
            <td mat-cell *matCellDef="let item"> {{item.listingId}} </td>
          </ng-container>

          <!-- Title Column -->
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef> Title </th>
            <td mat-cell *matCellDef="let item"> 
              <strong>{{item.title}}</strong>
              <div class="text-sm text-gray">{{item.subCategory}}</div>
            </td>
          </ng-container>

          <!-- Vendor Column -->
          <ng-container matColumnDef="vendor">
            <th mat-header-cell *matHeaderCellDef> Owner </th>
            <td mat-cell *matCellDef="let item">
              <div>{{item.vendorName}}</div>
              <div class="text-sm text-gray">{{item.vendorEmail}}</div>
            </td>
          </ng-container>

          <!-- Price Column -->
          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef> Price </th>
            <td mat-cell *matCellDef="let item"> {{item.basePrice | currency:'INR'}} </td>
          </ng-container>

          <!-- Status Column -->
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let item">
              <span class="status-badge" [ngClass]="item.status.toLowerCase().replace(' ', '-')">{{item.status}}</span>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef> Actions </th>
            <td mat-cell *matCellDef="let item">
              <button mat-icon-button color="primary" *ngIf="item.status === 'PendingApproval'" (click)="approveListing(item.listingId, true)" matTooltip="Approve">
                <mat-icon>check_circle</mat-icon>
              </button>
              <button mat-icon-button color="accent" *ngIf="item.status === 'PendingApproval'" (click)="approveListing(item.listingId, false)" matTooltip="Reject">
                <mat-icon>cancel</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteListing(item.listingId)" matTooltip="Delete Listing">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-cell" colspan="6">No listings found.</td>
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
      &.active { background: #E8F5E9; color: #388E3C; }
      &.booked { background: #E3F2FD; color: #1976D2; }
      &.inactive { background: #FFEBEE; color: #D32F2F; }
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
export class AdminPropertiesComponent implements OnInit {
  displayedColumns: string[] = ['listingId', 'title', 'vendor', 'price', 'status', 'actions'];
  listings: any[] = [];
  loading = true;

  constructor(private http: HttpClient, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loadListings();
  }

  loadListings() {
    this.loading = true;
    this.http.get<any[]>(`${environment.apiUrl}/admin/listings`).subscribe({
      next: (data) => {
        this.listings = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load listings', err);
        this.snackBar.open('Failed to load listings', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  approveListing(id: number, approve: boolean) {
    this.http.post(`${environment.apiUrl}/admin/listings/${id}/approve`, { approve }).subscribe({
      next: (res: any) => {
        this.snackBar.open(res.message, 'Close', { duration: 3000 });
        this.loadListings();
      },
      error: (err) => {
        console.error('Failed to update listing status', err);
        this.snackBar.open('Failed to update listing status', 'Close', { duration: 3000 });
      }
    });
  }

  deleteListing(id: number) {
    if (confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      this.http.delete(`${environment.apiUrl}/admin/listings/${id}`).subscribe({
        next: () => {
          this.snackBar.open('Listing deleted successfully', 'Close', { duration: 3000 });
          this.listings = this.listings.filter(p => p.listingId !== id);
        },
        error: (err) => {
          console.error('Failed to delete listing', err);
          this.snackBar.open('Failed to delete listing', 'Close', { duration: 3000 });
        }
      });
    }
  }
}
