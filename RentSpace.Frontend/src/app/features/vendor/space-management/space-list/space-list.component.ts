import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SpaceService } from '../../../../core/services/space.service';
import { Space } from '../../../../core/models';

@Component({
  selector: 'app-vendor-space-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatTableModule, MatSnackBarModule],
  template: `
    <div class="container section-padding">
      <div class="header d-flex justify-content-between mb-20">
         <h1>My Listed Spaces</h1>
         <button mat-flat-button color="primary" routerLink="/vendor/spaces/add">
            <mat-icon>add</mat-icon> Add New Space
         </button>
      </div>

      <mat-card class="premium-card">
        <mat-card-content>
          <table mat-table [dataSource]="spaces" class="w-100" *ngIf="spaces.length > 0; else noSpaces">
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef>Property</th>
              <td mat-cell *matCellDef="let s"><strong>{{ s.title }}</strong><br><small>{{ s.city }}</small></td>
            </ng-container>

            <ng-container matColumnDef="price">
              <th mat-header-cell *matHeaderCellDef>Rent</th>
              <td mat-cell *matCellDef="let s">{{ s.rentAmount | currency:'INR':'symbol':'1.0-0' }}/mo</td>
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
                 <button mat-icon-button color="primary" [routerLink]="['/vendor/spaces/edit', s.spaceId]" matTooltip="Edit"><mat-icon>edit</mat-icon></button>
                 <button mat-icon-button (click)="viewImages(s)" matTooltip="Manage Images"><mat-icon>image</mat-icon></button>
                 <button mat-icon-button color="warn" (click)="deleteSpace(s.spaceId)" matTooltip="Delete"><mat-icon>delete</mat-icon></button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>

          <ng-template #noSpaces>
             <div class="empty-state">
                <p>You haven't listed any spaces yet.</p>
             </div>
          </ng-template>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .w-100 { width: 100%; }
    .status-badge { padding: 4px 10px; border-radius: 15px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
    .Active { background: #e8f5e9; color: #2e7d32; }
    .Booked { background: #fff3e0; color: #ef6c00; }
    .empty-state { text-align: center; padding: 40px; color: #6c757d; }
    .header { display: flex; align-items: center; justify-content: space-between; }
  `]
})
export class VendorSpaceListComponent implements OnInit {
  spaces: Space[] = [];
  displayedColumns: string[] = ['title', 'price', 'status', 'actions'];

  constructor(private spaceService: SpaceService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loadSpaces();
  }

  loadSpaces() {
    this.spaceService.getMySpaces().subscribe(data => this.spaces = data);
  }

  deleteSpace(id: number) {
    if (confirm('Are you sure you want to delete this space? This action cannot be undone.')) {
      this.spaceService.deleteSpace(id).subscribe(() => {
        this.snackBar.open('Space deleted successfully', 'Close', { duration: 3000 });
        this.loadSpaces();
      });
    }
  }

  viewImages(s: Space) {
    // Implement image management dialog
  }
}
