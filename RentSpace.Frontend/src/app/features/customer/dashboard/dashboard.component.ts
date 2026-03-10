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
            <mat-icon>search</mat-icon>
            <h3>Browse Properties</h3>
            <p>Explore all available rental spaces filtered by city, category and budget</p>
            <span class="action-badge">Find a Space</span>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/customer/bookings">
            <mat-icon>receipt_long</mat-icon>
            <h3>My Bookings</h3>
            <p>View all your active, pending and past rental bookings</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/spaces" [queryParams]="{category: 'House'}">
            <mat-icon>cottage</mat-icon>
            <h3>Find a House</h3>
            <p>Browse independent houses available for rent near you</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/spaces" [queryParams]="{category: 'Apartment'}">
            <mat-icon>apartment</mat-icon>
            <h3>Find an Apartment</h3>
            <p>Browse furnished and unfurnished apartments in top cities</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/spaces" [queryParams]="{category: 'Office'}">
            <mat-icon>business_center</mat-icon>
            <h3>Find Office Space</h3>
            <p>Discover commercial and office spaces for your business</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/profile">
            <mat-icon>account_circle</mat-icon>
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
      margin: 32px auto;
      padding: 0 24px;
    }

    .welcome-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 36px 40px;
      border-radius: 20px;
      margin-bottom: 32px;
      color: white;
      box-shadow: 0 8px 32px rgba(29,53,87,0.15);
    }

    .customer-banner {
      background: linear-gradient(135deg, #457b9d 0%, #1d3557 100%);
    }

    .welcome-text h1 { font-size: 2rem; font-weight: 700; margin: 0 0 8px; }
    .welcome-text h1 span { color: #F4A261; }
    .welcome-text p { margin: 0; opacity: 0.85; }
    .welcome-avatar mat-icon { font-size: 80px; width: 80px; height: 80px; opacity: 0.3; }

    .cta-section { margin-bottom: 32px; }

    .cta-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 48px 40px;
      border-radius: 20px;
      border: 2px dashed #457b9d;
      background: #eaf4fb;
    }

    .cta-icon { font-size: 72px; width: 72px; height: 72px; color: #457b9d; margin-bottom: 16px; }
    .cta-card h2 { font-size: 1.6rem; color: #1d3557; margin: 0 0 12px; }
    .cta-card p { color: #555; margin: 0 0 24px; max-width: 420px; }

    .cta-btn {
      padding: 24px 32px !important;
      font-size: 1rem !important;
      border-radius: 50px !important;
      font-weight: 600;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 36px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px;
      border-radius: 16px;
      color: white;
    }

    .stat-card mat-icon { font-size: 40px; width: 40px; height: 40px; opacity: 0.85; }
    .stat-card h3 { font-size: 2rem; margin: 0; font-weight: 700; }
    .stat-card p { margin: 0; font-size: 0.85rem; opacity: 0.85; }

    .blue { background: linear-gradient(135deg, #457b9d, #1d3557); }
    .green { background: linear-gradient(135deg, #2C6E49, #40916c); }
    .orange { background: linear-gradient(135deg, #F4A261, #e76f51); }
    .red { background: linear-gradient(135deg, #e63946, #9d0208); }

    .quick-actions h2 { font-size: 1.4rem; color: #1d3557; margin-bottom: 20px; font-weight: 700; }

    .action-cards {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }

    .action-card {
      padding: 28px 20px !important;
      border-radius: 16px !important;
      cursor: pointer;
      transition: all 0.3s ease;
      text-align: center;
      border: 1px solid #e0e0e0 !important;
      position: relative;
    }

    .action-card.highlight {
      border: 2px solid #457b9d !important;
      background: #f0f7fc !important;
    }

    .action-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 12px 32px rgba(69,123,157,0.18) !important;
    }

    .action-card mat-icon { font-size: 44px; width: 44px; height: 44px; color: #457b9d; margin-bottom: 12px; }
    .action-card h3 { font-size: 1rem; font-weight: 600; color: #1a1a1a; margin: 0 0 8px; }
    .action-card p { font-size: 0.82rem; color: #777; margin: 0; }

    .action-badge {
      display: inline-block;
      margin-top: 12px;
      background: #457b9d;
      color: white;
      padding: 4px 16px;
      border-radius: 20px;
      font-size: 0.78rem;
      font-weight: 600;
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
