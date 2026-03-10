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
        <h1>Manage Properties</h1>
        <p>View all properties and remove if necessary.</p>
      </div>

      <div class="content-body" *ngIf="!loading; else spinner">
        <table mat-table [dataSource]="properties" class="mat-elevation-z8 custom-table">
          
          <!-- ID Column -->
          <ng-container matColumnDef="spaceId">
            <th mat-header-cell *matHeaderCellDef> ID </th>
            <td mat-cell *matCellDef="let prop"> {{prop.spaceId}} </td>
          </ng-container>

          <!-- Title Column -->
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef> Title </th>
            <td mat-cell *matCellDef="let prop"> {{prop.title}} </td>
          </ng-container>

          <!-- Vendor Column -->
          <ng-container matColumnDef="vendor">
            <th mat-header-cell *matHeaderCellDef> Owner </th>
            <td mat-cell *matCellDef="let prop">
              <div>{{prop.vendorName}}</div>
              <div class="text-sm text-gray">{{prop.vendorEmail}}</div>
            </td>
          </ng-container>

          <!-- Category Column -->
          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef> Category </th>
            <td mat-cell *matCellDef="let prop"> {{prop.category}} </td>
          </ng-container>

          <!-- Rent Column -->
          <ng-container matColumnDef="rent">
            <th mat-header-cell *matHeaderCellDef> Rent </th>
            <td mat-cell *matCellDef="let prop"> {{prop.rentAmount | currency:'INR'}} </td>
          </ng-container>

          <!-- Status Column -->
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let prop">
              <span class="status-badge" [ngClass]="prop.status.toLowerCase()">{{prop.status}}</span>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef> Actions </th>
            <td mat-cell *matCellDef="let prop">
              <button mat-icon-button color="warn" (click)="deleteProperty(prop.spaceId)" matTooltip="Delete Property">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-cell" colspan="7">No properties found.</td>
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
  displayedColumns: string[] = ['spaceId', 'title', 'vendor', 'category', 'rent', 'status', 'actions'];
  properties: any[] = [];
  loading = true;

  constructor(private http: HttpClient, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loadProperties();
  }

  loadProperties() {
    this.loading = true;
    this.http.get<any[]>(`${environment.apiUrl}/admin/properties`).subscribe({
      next: (data) => {
        this.properties = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load properties', err);
        this.snackBar.open('Failed to load properties', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  deleteProperty(id: number) {
    if (confirm('Are you sure you want to delete this property? This action cannot be undone and may affect active bookings.')) {
      this.http.delete(`${environment.apiUrl}/admin/properties/${id}`).subscribe({
        next: () => {
          this.snackBar.open('Property deleted successfully', 'Close', { duration: 3000 });
          this.properties = this.properties.filter(p => p.spaceId !== id);
        },
        error: (err) => {
          console.error('Failed to delete property', err);
          this.snackBar.open('Failed to delete property', 'Close', { duration: 3000 });
        }
      });
    }
  }
}
