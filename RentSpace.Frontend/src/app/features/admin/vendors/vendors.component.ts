import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-admin-vendors',
    standalone: true,
    imports: [
        CommonModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatSnackBarModule,
        MatProgressSpinnerModule
    ],
    template: `
    <div class="admin-page-container">
      <div class="page-header">
        <h1>Manage Vendors</h1>
        <p>View and manage property owners (vendors).</p>
      </div>

      <div class="content-body" *ngIf="!loading; else spinner">
        <table mat-table [dataSource]="vendors" class="mat-elevation-z8 custom-table">
          
          <!-- ID Column -->
          <ng-container matColumnDef="userId">
            <th mat-header-cell *matHeaderCellDef> ID </th>
            <td mat-cell *matCellDef="let vendor"> {{vendor.userId}} </td>
          </ng-container>

          <!-- Name Column -->
          <ng-container matColumnDef="fullName">
            <th mat-header-cell *matHeaderCellDef> Name </th>
            <td mat-cell *matCellDef="let vendor"> {{vendor.fullName}} </td>
          </ng-container>

          <!-- Email Column -->
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef> Email </th>
            <td mat-cell *matCellDef="let vendor"> {{vendor.email}} </td>
          </ng-container>

          <!-- Status Column -->
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let vendor">
              <span class="status-badge" [ngClass]="vendor.isActive ? 'active' : 'inactive'">
                {{vendor.isActive ? 'Active' : 'Deactivated'}}
              </span>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-cell" colspan="4">No vendors found.</td>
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
    }
    .status-badge {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 0.85rem;
      &.active { background: #E8F5E9; color: #388E3C; }
      &.inactive { background: #FFEBEE; color: #D32F2F; }
    }
    .loading-spinner {
      display: flex;
      justify-content: center;
      padding: 48px;
    }
  `]
})
export class AdminVendorsComponent implements OnInit {
    displayedColumns: string[] = ['userId', 'fullName', 'email', 'status'];
    vendors: any[] = [];
    loading = true;

    constructor(private http: HttpClient, private snackBar: MatSnackBar) { }

    ngOnInit() {
        this.loadVendors();
    }

    loadVendors() {
        this.loading = true;
        this.http.get<any[]>(`${environment.apiUrl}/admin/vendors`).subscribe({
            next: (data) => {
                this.vendors = data;
                this.loading = false;
            },
            error: (err) => {
                console.error('Failed to load vendors', err);
                this.snackBar.open('Failed to load vendors', 'Close', { duration: 3000 });
                this.loading = false;
            }
        });
    }
}
