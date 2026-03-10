import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of platform activities</p>
      </div>

      <div class="dashboard-content" *ngIf="!loading; else spinner">
        <div class="stats-grid">
          <mat-card class="stat-card">
            <mat-card-header>
              <mat-icon class="stat-icon users-icon">group</mat-icon>
              <div class="stat-info">
                <mat-card-subtitle>Total Users</mat-card-subtitle>
                <mat-card-title>{{ stats?.totalUsers || 0 }}</mat-card-title>
              </div>
            </mat-card-header>
            <mat-card-actions>
              <button mat-flat-button color="primary" class="manage-btn" routerLink="/admin/users">Manage Users</button>
            </mat-card-actions>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-header>
              <mat-icon class="stat-icon properties-icon">apartment</mat-icon>
              <div class="stat-info">
                <mat-card-subtitle>Total Properties</mat-card-subtitle>
                <mat-card-title>{{ stats?.totalProperties || 0 }}</mat-card-title>
              </div>
            </mat-card-header>
            <mat-card-actions>
              <button mat-flat-button color="primary" class="manage-btn" routerLink="/admin/properties">Manage Properties</button>
            </mat-card-actions>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-header>
              <mat-icon class="stat-icon bookings-icon">book_online</mat-icon>
              <div class="stat-info">
                <mat-card-subtitle>Total Bookings</mat-card-subtitle>
                <mat-card-title>{{ stats?.totalBookings || 0 }}</mat-card-title>
              </div>
            </mat-card-header>
            <mat-card-actions>
              <button mat-flat-button color="primary" class="manage-btn" routerLink="/admin/bookings">Manage Bookings</button>
            </mat-card-actions>
          </mat-card>
        </div>
      </div>

      <ng-template #spinner>
        <div class="loading-spinner">
          <mat-spinner diameter="50"></mat-spinner>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .dashboard-header {
      margin-bottom: 32px;
      h1 { margin: 0; font-size: 2.5rem; color: #333; }
      p { margin: 0; color: #666; font-size: 1.1rem; }
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
    }
    .stat-card {
      border-radius: 12px;
      transition: transform 0.2s;
      &:hover { transform: translateY(-5px); }
      mat-card-header {
        display: flex;
        align-items: center;
        padding-bottom: 16px;
      }
    }
    .stat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      margin-right: 16px;
      &.users-icon { color: #2196F3; }
      &.properties-icon { color: #4CAF50; }
      &.bookings-icon { color: #FF9800; }
    }
    .stat-info {
      mat-card-subtitle { font-size: 1rem; margin-bottom: 4px; }
      mat-card-title { font-size: 2rem; font-weight: bold; margin: 0; }
    }
    .loading-spinner {
      display: flex;
      justify-content: center;
      padding: 48px;
    }
    .manage-btn {
      width: 100%;
      color: white !important;
      font-weight: 500;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  stats: any = null;
  loading = true;

  constructor(private http: HttpClient) { }

  ngOnInit() {
    this.http.get<any>(`${environment.apiUrl}/admin/dashboard-stats`).subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching admin stats', err);
        this.loading = false;
      }
    });
  }
}
