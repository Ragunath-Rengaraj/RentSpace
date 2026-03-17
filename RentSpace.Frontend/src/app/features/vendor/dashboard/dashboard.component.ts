import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../../core/services/auth.service';
import { ListingService } from '../../../core/services/listing.service';
import { BookingService } from '../../../core/services/booking.service';
import { Listing } from '../../../core/models';

@Component({
  selector: 'app-vendor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatDividerModule],
  template: `
    <div class="dashboard-wrapper">

      <!-- Welcome Banner -->
      <div class="welcome-banner vendor-banner animate-fade-in text-premium">
        <div class="welcome-text">
          <h1>Welcome back, <span>{{ userName }}</span> 👋</h1>
          <p>Manage your properties and track bookings from your vendor dashboard.</p>
        </div>
        <div class="welcome-avatar">
          <mat-icon>storefront</mat-icon>
        </div>
      </div>

      <!-- CTA Card — Add Property Prompt -->
      <div class="cta-section animate-fade-in" *ngIf="totalSpaces === 0">
        <div class="cta-card vendor-cta shadow-sm">
          <mat-icon class="cta-icon">add_home_work</mat-icon>
          <h2>List Your First Property!</h2>
          <p>You haven't added any rental spaces yet. Start by posting your first property to attract customers.</p>
          <button mat-raised-button color="primary" routerLink="/vendor/spaces/add" class="cta-btn">
            <mat-icon>add</mat-icon> Add Your Property
          </button>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-grid animate-fade-in">
        <div class="stat-card green shadow-sm">
          <mat-icon>home_work</mat-icon>
          <div>
            <h3>{{ totalSpaces }}</h3>
            <p>Total Listings</p>
          </div>
        </div>
        <div class="stat-card orange shadow-sm">
          <mat-icon>event_available</mat-icon>
          <div>
            <h3>{{ activeSpaces }}</h3>
            <p>Active Spaces</p>
          </div>
        </div>
        <div class="stat-card blue shadow-sm">
          <mat-icon>book_online</mat-icon>
          <div>
            <h3>{{ totalBookings }}</h3>
            <p>Bookings Received</p>
          </div>
        </div>
        <div class="stat-card purple shadow-sm">
          <mat-icon>pending_actions</mat-icon>
          <div>
            <h3>{{ pendingBookings }}</h3>
            <p>Pending Approvals</p>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions animate-fade-in">
        <h2>Quick Actions</h2>
        <div class="action-cards">
          <mat-card class="action-card premium-card" routerLink="/vendor/spaces/add">
            <mat-icon>add_circle</mat-icon>
            <h3>Add New Property</h3>
            <p>Post a new rental space for customers to discover</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/vendor/spaces">
            <mat-icon>list_alt</mat-icon>
            <h3>My Listings</h3>
            <p>View, edit or manage all your posted properties</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/vendor/bookings">
            <mat-icon>bookmarks</mat-icon>
            <h3>Booking Requests</h3>
            <p>Review and confirm incoming booking requests</p>
          </mat-card>
          <mat-card class="action-card premium-card" routerLink="/profile">
            <mat-icon>manage_accounts</mat-icon>
            <h3>My Profile</h3>
            <p>Update your personal and contact details</p>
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
      box-shadow: 0 8px 32px rgba(44,110,73,0.15);
    }

    .vendor-banner {
      background: linear-gradient(135deg, #2C6E49 0%, #1a4731 100%);
    }

    .welcome-text h1 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0 0 8px 0;
    }

    .welcome-text h1 span {
      color: #F4A261;
    }

    .welcome-text p {
      margin: 0;
      opacity: 0.85;
      font-size: 1rem;
    }

    .welcome-avatar mat-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      opacity: 0.3;
    }

    /* CTA Section */
    .cta-section {
      margin-bottom: 32px;
    }

    .cta-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 48px 40px;
      border-radius: 20px;
      border: 2px dashed #2C6E49;
      background: #f0faf4;
    }

    .cta-icon {
      font-size: 72px;
      width: 72px;
      height: 72px;
      color: #2C6E49;
      margin-bottom: 16px;
    }

    .cta-card h2 {
      font-size: 1.6rem;
      color: #1a4731;
      margin: 0 0 12px;
    }

    .cta-card p {
      color: #555;
      margin: 0 0 24px;
      font-size: 1rem;
      max-width: 400px;
    }

    .cta-btn {
      padding: 24px 32px !important;
      font-size: 1rem !important;
      border-radius: 50px !important;
      font-weight: 600;
    }

    /* Stats */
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

    .stat-card mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      opacity: 0.85;
    }

    .stat-card h3 {
      font-size: 2rem;
      margin: 0;
      font-weight: 700;
    }

    .stat-card p {
      margin: 0;
      font-size: 0.85rem;
      opacity: 0.85;
    }

    .green { background: linear-gradient(135deg, #2C6E49, #40916c); }
    .orange { background: linear-gradient(135deg, #F4A261, #e76f51); }
    .blue { background: linear-gradient(135deg, #457b9d, #1d3557); }
    .purple { background: linear-gradient(135deg, #7b2d8b, #4a1060); }

    /* Quick Actions */
    .quick-actions h2 {
      font-size: 1.4rem;
      color: #1a4731;
      margin-bottom: 20px;
      font-weight: 700;
    }

    .action-cards {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }

    .action-card {
      padding: 28px 20px !important;
      border-radius: 16px !important;
      cursor: pointer;
      transition: all 0.3s ease;
      text-align: center;
      border: 1px solid #e0e0e0 !important;
    }

    .action-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 12px 32px rgba(44,110,73,0.15) !important;
      border-color: #2C6E49 !important;
    }

    .action-card mat-icon {
      font-size: 44px;
      width: 44px;
      height: 44px;
      color: #2C6E49;
      margin-bottom: 12px;
    }

    .action-card h3 {
      font-size: 1rem;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0 0 8px;
    }

    .action-card p {
      font-size: 0.82rem;
      color: #777;
      margin: 0;
    }

    @media (max-width: 992px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .action-cards { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 768px) {
      .welcome-avatar { display: none; }
      .welcome-text h1 { font-size: 1.6rem; }
    }

    @media (max-width: 480px) {
      .stats-grid, .action-cards { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  userName = '';
  totalSpaces = 0;
  activeSpaces = 0;
  totalBookings = 0;
  pendingBookings = 0;

  constructor(
    private authService: AuthService,
    private listingService: ListingService,
    private bookingService: BookingService
  ) { }

  ngOnInit() {
    this.userName = this.authService.currentUserValue?.fullName || 'Vendor';

    this.listingService.getMyListings().subscribe({
      next: (spaces: Listing[]) => {
        this.totalSpaces = spaces.length;
        this.activeSpaces = spaces.filter(s => s.status === 'Active').length;
      }
    });

    this.bookingService.getVendorBookings().subscribe({
      next: (bookings) => {
        this.totalBookings = bookings.length;
        this.pendingBookings = bookings.filter(b => b.status === 'Pending').length;
      }
    });
  }
}
