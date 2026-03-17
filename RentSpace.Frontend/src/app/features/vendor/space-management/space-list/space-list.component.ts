import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ListingService } from '../../../../core/services/listing.service';
import { Listing } from '../../../../core/models';

@Component({
  selector: 'app-vendor-space-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule, MatSnackBarModule],
  template: `
    <div class="container section-padding">
      <div class="header d-flex justify-content-between mb-20">
         <h1>My Listed Rentals</h1>
         <button mat-flat-button color="primary" routerLink="/vendor/spaces/add">
            <mat-icon>add</mat-icon> List New Item
         </button>
      </div>

      <mat-card class="premium-card">
        <mat-card-content>
          <table mat-table [dataSource]="spaces" class="w-100" *ngIf="spaces.length > 0; else noSpaces">
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef>Rental Item</th>
              <td mat-cell *matCellDef="let s">
                <div class="title-cell">
                  <strong>{{ s.title }}</strong>
                  <span class="subcat-label">{{ s.subCategoryName }}</span>
                </div>
                <small class="location-small">{{ s.city }}, {{ s.state }}</small>
              </td>
            </ng-container>

            <ng-container matColumnDef="price">
              <th mat-header-cell *matHeaderCellDef>Price</th>
              <td mat-cell *matCellDef="let s">{{ s.basePrice | currency:'INR':'symbol':'1.0-0' }}/{{ s.pricingUnit }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let s">
                 <span class="status-badge" [ngClass]="s.status">{{ s.status }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let s">
                 <button mat-icon-button color="primary" [routerLink]="['/vendor/spaces/edit', s.id]" matTooltip="Edit"><mat-icon>edit</mat-icon></button>
                 <button mat-icon-button (click)="viewImages(s)" matTooltip="Manage Images"><mat-icon>image</mat-icon></button>
                 <button mat-icon-button color="warn" (click)="deleteListing(s.id)" matTooltip="Delete"><mat-icon>delete</mat-icon></button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <ng-template #noSpaces>
             <div class="empty-state">
                <mat-icon style="font-size: 48px; width: 48px; height: 48px; color: #cbd5e1; margin-bottom: 15px;">inventory</mat-icon>
                <p>You haven't listed any items for rent yet.</p>
                <button mat-stroked-button color="primary" routerLink="/vendor/spaces/add">List Your First Item</button>
             </div>
          </ng-template>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .w-100 { width: 100%; }
    .title-cell { display: flex; align-items: center; gap: 8px; }
    .subcat-label { background: #f1f5f9; padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; color: #64748b; font-weight: 600; }
    .location-small { color: #94a3b8; }
    .status-badge { padding: 4px 10px; border-radius: 15px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
    .Active { background: #e8f5e9; color: #2e7d32; }
    .Booked { background: #fff3e0; color: #ef6c00; }
    .empty-state { text-align: center; padding: 60px 20px; color: #6c757d; }
    .header { display: flex; align-items: center; justify-content: space-between; }
  `]
})
export class VendorSpaceListComponent implements OnInit {
  spaces: Listing[] = [];
  displayedColumns: string[] = ['title', 'price', 'status', 'actions'];

  constructor(private listingService: ListingService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loadListings();
  }

  loadListings() {
    this.listingService.getMyListings().subscribe(data => this.spaces = data);
  }

  deleteListing(id: number) {
    if (confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      this.listingService.deleteListing(id).subscribe(() => {
        this.snackBar.open('Listing deleted successfully', 'Close', { duration: 3000 });
        this.loadListings();
      });
    }
  }

  viewImages(s: Listing) {
    // Implement image management dialog
  }
}
