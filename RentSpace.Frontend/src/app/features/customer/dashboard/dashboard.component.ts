import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';
import { BookingService } from '../../../core/services/booking.service';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="dashboard-wrapper">

      <!-- Welcome Banner -->
      <div class="welcome-banner customer-banner animate-fade-in text-premium">
        <div class="welcome-text">
          <h1>Hello, <span>{{ userName }}</span> 👋</h1>
          <p>Find and book your perfect rental space — houses, apartments, offices and more.</p>
        </div>
        <div class="welcome-avatar">
          <mat-icon>person</mat-icon>
        </div>
      </div>

      <!-- CTA Card — Book Property Prompt (shown when no bookings) -->
      <div class="cta-section animate-fade-in" *ngIf="totalBookings === 0">
        <div class="cta-card customer-cta shadow-sm">
          <mat-icon class="cta-icon">search</mat-icon>
          <h2>Ready to Find Your Space?</h2>
          <p>You haven't made any bookings yet. Browse hundreds of available rental spaces and book the one that's right for you!</p>
          <button mat-raised-button color="primary" routerLink="/spaces" class="cta-btn">
            <mat-icon>explore</mat-icon> Browse & Book Properties
          </button>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-grid animate-fade-in">
        <div class="stat-card blue shadow-sm">
          <mat-icon>book_online</mat-icon>
          <div>
            <h3>{{ totalBookings }}</h3>
            <p>Total Bookings</p>
          </div>
        </div>
        <div class="stat-card green shadow-sm">
          <mat-icon>check_circle</mat-icon>
          <div>
            <h3>{{ confirmedBookings }}</h3>
            <p>Confirmed</p>
          </div>
        </div>
        <div class="stat-card orange shadow-sm">
          <mat-icon>pending</mat-icon>
          <div>
            <h3>{{ pendingBookings }}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div class="stat-card red shadow-sm">
          <mat-icon>cancel</mat-icon>
          <div>
            <h3>{{ cancelledBookings }}</h3>
            <p>Cancelled</p>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions animate-fade-in">
        <h2>What would you like to do?</h2>
        <div class="action-cards">
          <mat-card class="action-card highlight" routerLink="/spaces">
            <div class="icon-bg search-bg">
              <mat-icon>search</mat-icon>
            </div>
            <h3>Browse Properties</h3>
            <p>Explore all available rental spaces filtered by city, category and budget</p>
            <span class="action-badge">Find a Space</span>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/customer/bookings">
            <div class="icon-bg booking-bg">
              <mat-icon>receipt_long</mat-icon>
            </div>
            <h3>My Bookings</h3>
            <p>View all your active, pending and past rental bookings</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/spaces" [queryParams]="{category: 'House'}">
            <div class="icon-bg house-bg">
              <mat-icon>cottage</mat-icon>
            </div>
            <h3>Find a House</h3>
            <p>Browse independent houses available for rent near you</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/spaces" [queryParams]="{category: 'Apartment'}">
            <div class="icon-bg apartment-bg">
              <mat-icon>apartment</mat-icon>
            </div>
            <h3>Find an Apartment</h3>
            <p>Browse furnished and unfurnished apartments in top cities</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/spaces" [queryParams]="{category: 'Turf'}">
            <div class="icon-bg turf-bg">
              <mat-icon>sports_soccer</mat-icon>
            </div>
            <h3>Find a Turf</h3>
            <p>Book cricket turfs, football grounds, and sports courts near you</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/profile">
            <div class="icon-bg profile-bg">
              <mat-icon>account_circle</mat-icon>
            </div>
            <h3>My Profile</h3>
            <p>Update your personal info and contact details</p>
          </mat-card>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .dashboard-wrapper {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 24px 80px;
      min-height: calc(100vh - 80px);
      background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);
    }

    .welcome-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 48px 56px;
      border-radius: 24px;
      margin-bottom: 48px;
      color: white;
      box-shadow: 0 20px 40px rgba(29,53,87,0.15);
      position: relative;
      overflow: hidden;
    }

    .customer-banner {
      background: linear-gradient(135deg, #1d3557 0%, #457b9d 100%);
    }

    .welcome-text h1 { font-size: 2.5rem; font-weight: 900; margin: 0 0 12px; letter-spacing: -0.5px; }
    .welcome-text h1 span { color: #F4A261; }
    .welcome-text p { margin: 0; opacity: 0.9; font-size: 1.1rem; }
    .welcome-avatar mat-icon { font-size: 120px; width: 120px; height: 120px; opacity: 0.15; position: absolute; right: -20px; bottom: -20px; }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
      margin-bottom: 60px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 32px 24px;
      border-radius: 20px;
      color: white;
      transition: transform 0.3s ease;
    }
    .stat-card:hover { transform: translateY(-5px); }

    .stat-card mat-icon { font-size: 48px; width: 48px; height: 48px; opacity: 0.9; }
    .stat-card h3 { font-size: 2.25rem; margin: 0; font-weight: 800; line-height: 1; }
    .stat-card p { margin: 4px 0 0; font-size: 0.95rem; font-weight: 600; opacity: 0.9; }

    .blue { background: linear-gradient(135deg, #457b9d, #1d3557); }
    .green { background: linear-gradient(135deg, #2C6E49, #40916c); }
    .orange { background: linear-gradient(135deg, #F4A261, #e76f51); }
    .red { background: linear-gradient(135deg, #e63946, #9d0208); }

    .quick-actions h2 { font-size: 1.75rem; color: #1e293b; margin-bottom: 32px; font-weight: 900; text-align: center; }

    .action-cards {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 32px;
    }

    .action-card {
      padding: 40px 32px !important;
      border-radius: 24px !important;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      text-align: center;
      border: 1px solid rgba(0,0,0,0.05) !important;
      border-top: 5px solid #457b9d !important;
      background: white !important;
      display: flex;
      flex-direction: column;
      align-items: center;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03) !important;
    }

    .action-card.highlight {
      border: 2px solid #457b9d !important;
      border-top: 5px solid #166534 !important;
      box-shadow: 0 20px 40px rgba(22, 101, 52, 0.12) !important;
    }

    .action-card:hover {
      transform: translateY(-12px);
      box-shadow: 0 25px 50px -12px rgba(69,123,157,0.2) !important;
      border-color: rgba(69,123,157,0.3) !important;
    }

    .action-card.highlight:hover {
      box-shadow: 0 25px 50px -12px rgba(22, 101, 52, 0.25) !important;
    }

    .icon-bg {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 24px;
      transition: transform 0.4s ease;
    }
    .action-card:hover .icon-bg { transform: scale(1.1) rotate(5deg); }

    .search-bg { background: #ecf3f9; }
    .booking-bg { background: #fef3e9; }
    .house-bg { background: #f0fdf4; }
    .apartment-bg { background: #fff7ed; }
    .turf-bg { background: #f0fdfa; }
    .profile-bg { background: #f8fafc; }

    .action-card mat-icon { font-size: 40px; width: 40px; height: 40px; color: #457b9d; }
    .house-bg mat-icon, .turf-bg mat-icon { color: #166534; }
    
    .action-card h3 { 
      font-size: 1.35rem; 
      font-weight: 800; 
      color: #0f172a; 
      margin: 0 0 12px;
      font-family: 'Outfit', sans-serif;
    }
    .action-card p { font-size: 1rem; color: #64748b; margin: 0; line-height: 1.6; }

    .action-badge {
      margin-top: 24px;
      background: #166534;
      color: white;
      padding: 8px 24px;
      border-radius: 30px;
      font-size: 0.9rem;
      font-weight: 800;
      letter-spacing: 0.5px;
      box-shadow: 0 4px 12px rgba(22, 101, 52, 0.2);
    }

    @media (max-width: 900px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .action-cards { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 600px) {
      .welcome-banner { padding: 32px; }
      .welcome-text h1 { font-size: 1.75rem; }
    }
    @media (max-width: 480px) {
      .stats-grid, .action-cards { grid-template-columns: 1fr; }
    }

    @media (max-width: 900px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .action-cards { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 480px) {
      .stats-grid, .action-cards { grid-template-columns: 1fr; }
      .welcome-avatar { display: none; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  userName = '';
  totalBookings = 0;
  confirmedBookings = 0;
  pendingBookings = 0;
  cancelledBookings = 0;

  constructor(
    private authService: AuthService,
    private bookingService: BookingService
  ) { }

  ngOnInit() {
    this.userName = this.authService.currentUserValue?.fullName || 'Customer';

    this.bookingService.getMyBookings().subscribe({
      next: (bookings) => {
        this.totalBookings = bookings.length;
        this.confirmedBookings = bookings.filter(b => b.status === 'Confirmed').length;
        this.pendingBookings = bookings.filter(b => b.status === 'Pending').length;
        this.cancelledBookings = bookings.filter(b => b.status === 'Cancelled').length;
      }
    });
  }
}
