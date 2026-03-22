import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { Observable } from 'rxjs';
import { AuthResponse } from '../../core/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule, MatDividerModule],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <div class="container nav-container">
        <a routerLink="/" class="logo">
          <mat-icon>home_work</mat-icon>
          <span>Rental<span>Booking</span></span>
        </a>

        <span class="spacer"></span>

        <div class="nav-links">
          <button mat-icon-button (click)="themeService.toggleTheme()" class="theme-toggle" aria-label="Toggle theme">
            <mat-icon>{{ (themeService.isDarkMode$ | async) ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>

          <a mat-button routerLink="/spaces" *ngIf="!authService.isVendor && !authService.isAdmin">Browse Spaces</a>

          <ng-container *ngIf="currentUser$ | async as user; else guestLinks">
            <!-- Admin Shared Links -->
            <ng-container *ngIf="authService.isAdmin">
              <a mat-button routerLink="/admin/dashboard">Dashboard</a>
              <a mat-button routerLink="/admin/users">Users</a>
              <a mat-button routerLink="/admin/vendors">Vendors</a>
              <a mat-button routerLink="/admin/properties">Listings</a>
              <a mat-button routerLink="/admin/bookings">Bookings</a>
            </ng-container>

            <!-- Vendor Shared Links -->
            <ng-container *ngIf="authService.isVendor">
              <a mat-button routerLink="/vendor/dashboard">Dashboard</a>
              <a mat-button routerLink="/vendor/spaces/add">Add Property</a>
              <a mat-button routerLink="/vendor/bookings">Bookings</a>
            </ng-container>

            <!-- Customer Shared Links -->
            <ng-container *ngIf="authService.isCustomer">
              <a mat-button routerLink="/customer/dashboard">Dashboard</a>
              <a mat-button routerLink="/customer/bookings">My Bookings</a>
            </ng-container>

            <button mat-button [matMenuTriggerFor]="userMenu" class="user-btn">
              <mat-icon>account_circle</mat-icon>
              <span>{{ user.fullName }}</span>
            </button>
            <mat-menu #userMenu="matMenu">
              <button mat-menu-item routerLink="/profile">
                <mat-icon>person</mat-icon>
                <span>Profile</span>
              </button>
              
              <mat-divider></mat-divider>
              <button mat-menu-item (click)="logout()">
                <mat-icon>exit_to_app</mat-icon>
                <span>Logout</span>
              </button>
            </mat-menu>
          </ng-container>

          <ng-template #guestLinks>
            <a mat-button routerLink="/login">Login</a>
            <a mat-flat-button color="accent" routerLink="/register" class="register-btn">Register</a>
          </ng-template>
        </div>
      </div>
    </mat-toolbar>
  `,
  styles: [`
    .navbar {
      background: var(--header-bg) !important;
      height: 80px;
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: var(--card-shadow);
      transition: var(--transition);
    }
    .nav-container {
      display: flex;
      align-items: center;
      width: 100%;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: white;
      font-weight: 700;
      font-size: 20px;
      mat-icon { font-size: 30px; width: 30px; height: 30px; }
      span span { color: var(--accent-color); }
    }
    .spacer { flex: 1 1 auto; }
    .nav-links {
      display: flex;
      gap: 15px;
      align-items: center;
    }
    .user-btn {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .register-btn {
      border-radius: 25px;
      padding: 0 25px;
    }
    @media (max-width: 600px) {
      .nav-links a:not(.register-btn) { display: none; }
    }
  `]
})
export class NavbarComponent {
  currentUser$: Observable<AuthResponse | null>;

  constructor(public authService: AuthService, public themeService: ThemeService) {
    this.currentUser$ = this.authService.currentUser$;
  }

  logout() {
    this.authService.logout();
  }
}
