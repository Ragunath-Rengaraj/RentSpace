import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { SpaceService } from '../../../core/services/space.service';
import { ReviewService } from '../../../core/services/review.service';
import { AuthService } from '../../../core/services/auth.service';
import { Space, Review, UserRole } from '../../../core/models';
import { environment } from '../../../../environments/environment';
import { ReviewListComponent } from './review-list/review-list.component';
import { BookingDialogComponent } from './booking-dialog/booking-dialog.component';

@Component({
  selector: 'app-space-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatTabsModule,
    MatDialogModule,
    MatCardModule,
    ReviewListComponent
  ],
  template: `
    <div class="detail-page container section-padding" *ngIf="space">
      <div class="header-section animate-fade-in">
        <div class="breadcrumb">
           <a routerLink="/spaces">Spaces</a> / <span>{{ space.category }}</span>
        </div>
        <h1>{{ space.title }}</h1>
        <p class="location-top">
          <mat-icon>location_on</mat-icon>
          {{ space.address }}, {{ space.city }}, {{ space.state }} - {{ space.pincode }}
        </p>
      </div>

      <div class="space-hero-image animate-fade-in" style="animation-delay: 0.1s">
        <img [src]="getPrimaryImage()" [alt]="space.title">
      </div>

      <div class="content-grid animate-fade-in" style="animation-delay: 0.2s">
        <div class="main-content">
          <mat-tab-group>
            <mat-tab label="Overview">
              <div class="tab-padding">
                <h3>Description</h3>
                <p class="description">{{ space.description }}</p>
                
                <mat-divider class="mb-20"></mat-divider>
                
                <h3>Amenities</h3>
                <div class="amenities-grid">
                  <div class="amenity-item" *ngFor="let amenity of space.amenities">
                    <mat-icon>check_circle</mat-icon>
                    {{ amenity }}
                  </div>
                </div>

                <mat-divider class="mb-20 mt-20"></mat-divider>

                <h3>Property Details</h3>
                <div class="overview-container">
                  <div class="overview-item">
                    <label>Area</label>
                    <p>{{ space.areaSqFt }} sqft</p>
                  </div>
                  <div class="overview-item">
                    <label>Max Occupants</label>
                    <p>{{ space.maxOccupants }}</p>
                  </div>
                  <div class="overview-item">
                    <label>Furnishing</label>
                    <p>{{ space.furnishing }}</p>
                  </div>
                  <div class="overview-item">
                    <label>Pet Friendly</label>
                    <p>{{ space.petFriendly ? 'Yes' : 'No' }}</p>
                  </div>
                  <div class="overview-item">
                    <label>Parking</label>
                    <p>{{ space.parkingAvailable ? 'Yes' : 'No' }}</p>
                  </div>
                </div>
              </div>
            </mat-tab>
            
            <mat-tab [label]="'Reviews (' + space.reviewCount + ')'">
              <div class="tab-padding">
                <app-review-list [reviews]="reviews" [spaceId]="space.spaceId"></app-review-list>
              </div>
            </mat-tab>
          </mat-tab-group>
        </div>

        <div class="sidebar">
          <mat-card class="premium-card pricing-card">
            <mat-card-content>
              <div class="price">
                <span class="amount">{{ space.rentAmount | currency:'INR':'symbol':'1.0-0' }}</span>
                <span class="period">/month</span>
              </div>
              <div class="deposit">
                Deposit: <strong>{{ space.depositAmount | currency:'INR':'symbol':'1.0-0' }}</strong>
              </div>
              
              <mat-divider class="mb-20"></mat-divider>
              
              <div class="vendor-info">
                 <p class="label">Listed by</p>
                 <div class="vendor-profile">
                    <mat-icon>account_circle</mat-icon>
                    <div>
                       <p class="name">{{ space.vendorName }}</p>
                       <p class="contact"><mat-icon>phone</mat-icon> {{ space.vendorPhone }}</p>
                    </div>
                 </div>
              </div>

              <button mat-flat-button color="accent" class="book-btn" (click)="openBookingDialog()" [disabled]="!isBookingAllowed()">
                {{ getBookingBtnText() }}
              </button>
              
              <p class="hint" *ngIf="!isLoggedIn()">Please login to book this space.</p>
              <p class="hint" *ngIf="isVendor()">Vendors cannot book spaces.</p>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-page { padding-top: 40px; }
    .header-section {
       margin-bottom: 30px;
       .breadcrumb { font-size: 0.9rem; color: #6c757d; margin-bottom: 10px; a { color: inherit; text-decoration: none; } }
       h1 { font-size: 2.5rem; font-weight: 800; color: var(--primary-color); margin-bottom: 5px; }
       .location-top { display: flex; align-items: center; gap: 5px; color: #495057; mat-icon { font-size: 18px; width: 18px; height: 18px; } }
    }
    .space-hero-image {
       width: 100%;
       margin-bottom: 36px;
       border-radius: 16px;
       overflow: hidden;
       box-shadow: 0 8px 32px rgba(0,0,0,0.12);
       img {
         width: 100%;
         height: 420px;
         object-fit: cover;
         display: block;
         transition: transform 0.4s ease;
       }
       &:hover img { transform: scale(1.02); }
    }
    .content-grid {
       display: grid;
       grid-template-columns: 1fr 350px;
       gap: 40px;
    }
    .tab-padding { padding: 30px 0; }
    /* ── Tab navigation overrides ── */
    ::ng-deep .mat-tab-group, ::ng-deep .mat-mdc-tab-group {
      .mat-tab-header, .mat-mdc-tab-header {
        background: #ffffff;
        border-bottom: 1px solid #e5e5e5;
        box-shadow: none;
      }
      .mat-tab-label, .mat-mdc-tab {
        color: #555;
        font-size: 16px;
        font-weight: 500;
        opacity: 1;
        min-width: 120px;
      }
      .mat-tab-label-active, .mat-mdc-tab.mdc-tab--active {
        color: var(--primary-color) !important;
        .mdc-tab-indicator__content--underline { border-color: var(--primary-color) !important; }
      }
      .mat-ink-bar, .mdc-tab-indicator__content--underline {
        background-color: var(--primary-color) !important;
        border-color: var(--primary-color) !important;
        height: 3px;
      }
      .mat-tab-body-wrapper, .mat-mdc-tab-body-wrapper {
        background: #ffffff;
      }
    }

    h3 { color: var(--primary-color); font-weight: 700; margin-bottom: 20px; }
    .description { line-height: 1.8; color: #495057; font-size: 1.1rem; }
    .amenities-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; 
       .amenity-item { display: flex; align-items: center; gap: 10px; mat-icon { color: var(--primary-color); } }
    }
    .overview-container {
       background: #ffffff;
       padding: 25px;
       border-radius: 10px;
       display: grid;
       grid-template-columns: repeat(2, 1fr);
       gap: 16px;
       margin-top: 8px;
       .overview-item {
         border: 1px solid #e5e5e5;
         padding: 15px 18px;
         border-radius: 8px;
         background: #fff;
         label {
           display: block;
           font-size: 13px;
           color: #666;
           margin-bottom: 6px;
           font-weight: 500;
         }
         p {
           font-size: 16px;
           font-weight: 600;
           color: #222;
           margin: 0;
         }
       }
    }
    .sidebar { position: sticky; top: 100px; height: fit-content; }
    .pricing-card { padding: 25px; 
       .price { margin-bottom: 10px; .amount { font-size: 2.2rem; font-weight: 800; color: var(--primary-color); } .period { color: #6c757d; } }
       .deposit { color: #495057; margin-bottom: 25px; }
    }
    .vendor-info { margin-bottom: 25px; .label { font-size: 0.85rem; color: #6c757d; margin-bottom: 10px; } }
    .vendor-profile { display: flex; align-items: center; gap: 15px;
       mat-icon { font-size: 40px; width: 40px; height: 40px; color: #ddd; }
       .name { font-weight: 700; margin: 0; }
       .contact { font-size: 0.85rem; color: #6c757d; margin: 0; display: flex; align-items: center; gap: 5px; mat-icon { font-size: 14px; width: 14px; height: 14px; } }
    }
    .book-btn { width: 100%; height: 55px; border-radius: 8px; font-size: 1.2rem; font-weight: 700; }
    .hint { text-align: center; color: #dc3545; font-size: 0.85rem; margin-top: 10px; }
    @media (max-width: 991px) {
       .space-hero-image img { height: 260px; }
       .content-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class SpaceDetailComponent implements OnInit {
  space?: Space;
  reviews: Review[] = [];

  constructor(
    private route: ActivatedRoute,
    private spaceService: SpaceService,
    private reviewService: ReviewService,
    private authService: AuthService,
    private dialog: MatDialog,
    private router: Router
  ) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      this.loadSpace(id);
      this.loadReviews(id);
    });
  }

  loadSpace(id: number) {
    this.spaceService.getSpaceById(id).subscribe(space => {
      this.space = space;
    });
  }

  loadReviews(id: number) {
    this.reviewService.getSpaceReviews(id).subscribe(reviews => {
      this.reviews = reviews;
    });
  }


  isLoggedIn(): boolean {
    return this.authService.isLoggedIn;
  }

  isVendor(): boolean {
    return this.authService.userRole === UserRole.Vendor;
  }

  isBookingAllowed(): boolean {
    return this.isLoggedIn() && this.authService.userRole === UserRole.Customer;
  }

  getBookingBtnText(): string {
    if (!this.isLoggedIn()) return 'Login to Book';
    if (this.isVendor()) return 'Vendor Access Only';
    return 'Book Now';
  }

  openBookingDialog() {
    if (!this.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    this.dialog.open(BookingDialogComponent, {
      width: '500px',
      data: { space: this.space }
    });
  }

  getPrimaryImage(): string {
    if (!this.space) return 'assets/images/default.jpg';

    let url = '';
    if (this.space.primaryImageUrl) {
      url = this.space.primaryImageUrl;
    } else if (this.space.images && this.space.images.length > 0) {
      const primary = this.space.images.find(img => img.isPrimary);
      if (primary) url = primary.imageUrl;
    }

    if (!url) return this.getCategoryImage(this.space.category);

    if (url.startsWith('/uploads') || url.startsWith('/images')) {
      return environment.apiUrl.replace('/api', '') + url;
    }
    return url;
  }

  getCategoryImage(category: string): string {
    switch (category) {
      case 'Apartment':
        return 'assets/images/apartment.jpg';
      case 'House':
        return 'assets/images/house.jpg';
      case 'Office':
        return 'assets/images/office.jpg';
      case 'Warehouse':
        return 'assets/images/warehouse.jpg';
      case 'Shop':
        return 'assets/images/shop.jpg';
      default:
        return 'assets/images/default.jpg';
    }
  }
}
