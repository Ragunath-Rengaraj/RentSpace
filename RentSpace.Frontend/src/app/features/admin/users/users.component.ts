import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'app-admin-users',
    standalone: true,
    imports: [
        CommonModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatSlideToggleModule,
        MatSnackBarModule,
        MatProgressSpinnerModule
    ],
    template: `
    <div class="admin-page-container">
      <div class="page-header">
        <h1>Manage Users</h1>
        <p>View, activate, deactivate, or delete users.</p>
      </div>

      <div class="content-body" *ngIf="!loading; else spinner">
        <table mat-table [dataSource]="users" class="mat-elevation-z8 custom-table">
          
          <!-- ID Column -->
          <ng-container matColumnDef="userId">
            <th mat-header-cell *matHeaderCellDef> ID </th>
            <td mat-cell *matCellDef="let user"> {{user.userId}} </td>
          </ng-container>

          <!-- Name Column -->
          <ng-container matColumnDef="fullName">
            <th mat-header-cell *matHeaderCellDef> Name </th>
            <td mat-cell *matCellDef="let user"> {{user.fullName}} </td>
          </ng-container>

          <!-- Email Column -->
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef> Email </th>
            <td mat-cell *matCellDef="let user"> {{user.email}} </td>
          </ng-container>

          <!-- Role Column -->
          <ng-container matColumnDef="role">
            <th mat-header-cell *matHeaderCellDef> Role </th>
            <td mat-cell *matCellDef="let user">
              <span class="role-badge" [ngClass]="user.role.toLowerCase()">{{user.role}}</span>
            </td>
          </ng-container>

          <!-- Status Column -->
          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef> Status </th>
            <td mat-cell *matCellDef="let user">
              <mat-slide-toggle 
                [checked]="user.isActive"
                (change)="toggleStatus(user, $event.checked)">
                {{user.isActive ? 'Active' : 'Inactive'}}
              </mat-slide-toggle>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef> Actions </th>
            <td mat-cell *matCellDef="let user">
              <button mat-icon-button color="warn" (click)="deleteUser(user.userId)" matTooltip="Delete User" [disabled]="user.role === 'Admin'">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-cell" colspan="6">No users found.</td>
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
    .role-badge {
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 0.85rem;
      font-weight: 500;
      &.admin { background: #E3F2FD; color: #1976D2; }
      &.vendor { background: #E8F5E9; color: #388E3C; }
      &.customer { background: #FFF3E0; color: #F57C00; }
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
export class AdminUsersComponent implements OnInit {
    displayedColumns: string[] = ['userId', 'fullName', 'email', 'role', 'status', 'actions'];
    users: any[] = [];
    loading = true;

    constructor(private http: HttpClient, private snackBar: MatSnackBar) { }

    ngOnInit() {
        this.loadUsers();
    }

    loadUsers() {
        this.loading = true;
        this.http.get<any[]>(`${environment.apiUrl}/admin/users`).subscribe({
            next: (data) => {
                this.users = data;
                this.loading = false;
            },
            error: (err) => {
                console.error('Failed to load users', err);
                this.snackBar.open('Failed to load users', 'Close', { duration: 3000 });
                this.loading = false;
            }
        });
    }

    toggleStatus(user: any, isActive: boolean) {
        if (user.role === 'Admin') {
            this.snackBar.open('Cannot change status of Admin users', 'Close', { duration: 3000 });
            user.isActive = !isActive; // revert toggle visually
            this.users = [...this.users]; // trigger change detection for the table
            return;
        }

        this.http.put(`${environment.apiUrl}/admin/users/${user.userId}/status`, { isActive }).subscribe({
            next: () => {
                user.isActive = isActive;
                this.snackBar.open(`User mapped to ${isActive ? 'Active' : 'Inactive'}`, 'Close', { duration: 3000 });
            },
            error: (err) => {
                console.error('Failed to update status', err);
                this.snackBar.open('Failed to update status', 'Close', { duration: 3000 });
                user.isActive = !isActive; // Revert visually on error
                this.users = [...this.users];
            }
        });
    }

    deleteUser(id: number) {
        if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            this.http.delete(`${environment.apiUrl}/admin/users/${id}`).subscribe({
                next: () => {
                    this.snackBar.open('User deleted successfully', 'Close', { duration: 3000 });
                    this.users = this.users.filter(u => u.userId !== id);
                },
                error: (err) => {
                    console.error('Failed to delete user', err);
                    this.snackBar.open('Failed to delete user', 'Close', { duration: 3000 });
                }
            });
        }
    }
}
