import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { ListingService } from '../../../core/services/listing.service';
import { ReviewService } from '../../../core/services/review.service';
import { AuthService } from '../../../core/services/auth.service';
import { Listing, Review, UserRole } from '../../../core/models';
import { environment } from '../../../../environments/environment';
import { ReviewListComponent } from './review-list/review-list.component';
import { BookingDialogComponent } from './booking-dialog/booking-dialog.component';

@Component({
  selector: 'app-listing-detail',
  standalone: true,
  imports: [
    CommonModule, 
    RouterLink, 
    MatTabsModule, 
    MatIconModule, 
    MatButtonModule, 
    MatDividerModule,
    MatDialogModule,
    MatCardModule,
    ReviewListComponent
  ],
  template: `
    <div class="detail-page container section-padding" *ngIf="listing">
      <div class="header-section animate-fade-in">
        <div class="breadcrumb">
           <a routerLink="/spaces">Explore</a> / <span class="active">{{ listing.subCategoryName }}</span>
        </div>
        <h1 class="listing-title">{{ listing.title }}</h1>
        <p class="location-top">
          <mat-icon>location_on</mat-icon>
          {{ listing.address }}, {{ listing.city }}, {{ listing.state }} - {{ listing.pincode }}
        </p>
      </div>

      <div class="space-hero-image animate-fade-in" style="animation-delay: 0.1s">
        <img [src]="getPrimaryImage()" [alt]="listing.title">
      </div>

      <div class="content-grid animate-fade-in" style="animation-delay: 0.2s">
        <div class="main-content">
          <mat-tab-group class="custom-tabs">
            <mat-tab label="Overview">
              <div class="tab-padding">
                <section class="info-section">
                  <h3 class="section-title">Description</h3>
                  <p class="description-text">{{ listing.description }}</p>
                </section>
                
                <mat-divider class="mb-30 mt-30"></mat-divider>
                
                <section class="info-section">
                  <h3 class="section-title">Amenities</h3>
                  <div class="amenities-grid" *ngIf="listing.amenities && listing.amenities.length > 0; else noAmenities">
                    <div class="amenity-item" *ngFor="let amenity of listing.amenities">
                      <mat-icon>check_circle</mat-icon>
                      <span>{{ amenity }}</span>
                    </div>
                  </div>
                  <ng-template #noAmenities>
                    <p class="no-amenities">
                      <mat-icon>info_outline</mat-icon>
                      No amenities listed for this space
                    </p>
                  </ng-template>
                </section>

                <mat-divider class="mb-30 mt-30"></mat-divider>

                <section class="info-section">
                  <h3 class="section-title">Listing Details</h3>
                  <div class="details-grid">
                    <div class="detail-card" *ngFor="let attr of getDynamicAttributes()">
                      <div class="detail-icon">{{ attr.icon }}</div>
                      <div class="detail-content">
                        <label class="detail-label">{{ attr.key }}</label>
                        <p class="detail-value">{{ attr.value }}</p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </mat-tab>
            
            <mat-tab [label]="'Reviews (' + listing.reviewCount + ')'">
              <div class="tab-padding">
                <app-review-list [reviews]="reviews" [listingId]="listing.id"></app-review-list>
              </div>
            </mat-tab>
          </mat-tab-group>
        </div>

        <div class="sidebar">
          <mat-card class="booking-card premium-shadow">
            <mat-card-content>
              <div class="price-header">
                <div class="price-main">
                  <span class="currency">₹</span>
                  <span class="amount-prominent">{{ listing.basePrice | number:'1.0-0' }}</span>
                  <span class="period-text">/{{ getPricingUnit() }}</span>
                </div>
                <div class="security-chip" *ngIf="listing.depositAmount > 0">
                  <mat-icon>security</mat-icon>
                  ₹{{ listing.depositAmount | number:'1.0-0' }} Deposit
                </div>
              </div>
              
              <mat-divider class="mb-25 mt-10"></mat-divider>
              
              <div class="host-section">
                 <p class="host-label">Listed by</p>
                 <div class="host-profile-box">
                    <div class="host-avatar">
                      <mat-icon>account_circle</mat-icon>
                    </div>
                    <div class="host-details">
                       <p class="host-name">{{ listing.vendorName }}</p>
                       <a [href]="'tel:' + listing.vendorPhone" class="host-phone">
                         <mat-icon>phone</mat-icon> {{ listing.vendorPhone }}
                       </a>
                    </div>
                 </div>
              </div>

              <div class="action-buttons">
                <button mat-flat-button class="book-now-btn" (click)="openBookingDialog()" [disabled]="!isBookingAllowed()">
                  {{ getBookingBtnText() }}
                </button>
                
                <button mat-stroked-button class="contact-host-btn">
                  <mat-icon>chat_bubble_outline</mat-icon>
                  Contact Host
                </button>
              </div>
              
              <div class="status-msg" *ngIf="!isLoggedIn()">
                <mat-icon>login</mat-icon>
                <span>Please login to book this space.</span>
              </div>
              <div class="status-msg warning" *ngIf="isVendor()">
                <mat-icon>block</mat-icon>
                <span>Vendors cannot book listings.</span>
              </div>
            </mat-card-content>
          </mat-card>
          
          <div class="safety-tip">
            <mat-icon>verified_user</mat-icon>
            <p>RentSpace Secure: Your payment is safe with us.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .detail-page { padding-top: 40px; }
    .header-section { margin-bottom: 30px; }
    .listing-title { margin: 10px 0; font-size: 2.5rem; font-weight: 900; color: #0f172a; letter-spacing: -1px; }
    .breadcrumb { font-size: 0.9rem; color: #64748b; font-weight: 500; a { color: #64748b; text-decoration: none; &:hover { color: #166534; } } .active { color: #166534; font-weight: 700; } }
    .location-top { display: flex; align-items: center; gap: 6px; color: #64748b; font-weight: 500; mat-icon { font-size: 20px; width: 20px; height: 20px; color: #166534; } }
    
    .space-hero-image { 
      width: 100%; height: 550px; border-radius: 30px; overflow: hidden; margin-bottom: 50px; 
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.15); 
      img { width: 100%; height: 100%; object-fit: cover; } 
    }
    
    .content-grid { display: grid; grid-template-columns: 1fr 400px; gap: 50px; }
    .main-content { background: white !important; border-radius: 24px; padding: 10px 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }

    /* Modern Tabs Styling */
    ::ng-deep .custom-tabs { background: white !important; border-radius: 24px; }
    ::ng-deep .custom-tabs .mat-mdc-tab-header { border-bottom: 1px solid #f1f5f9; background: white !important; }
    ::ng-deep .custom-tabs .mat-mdc-tab-body-wrapper { background: white !important; }
    ::ng-deep .custom-tabs .mat-mdc-tab .mdc-tab__text-label { color: #64748b !important; font-weight: 600; font-size: 1rem; }
    ::ng-deep .custom-tabs .mat-mdc-tab.mdc-tab--active .mdc-tab__text-label { color: #166534 !important; font-weight: 800; }
    ::ng-deep .custom-tabs .mat-mdc-tab-group.mat-primary .mat-mdc-tab-labels .mdc-tab-indicator__content--underline {
      border-color: #166534 !important; border-width: 3px; border-radius: 3px 3px 0 0;
    }

    .tab-padding { padding: 40px 0; background: white !important; }
    .section-title { font-size: 1.4rem; font-weight: 800; color: #000000; margin-bottom: 24px; }
    .description-text { line-height: 1.8; color: #000000; font-size: 1.1rem; }

    .amenities-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 15px; }
    .amenity-item { 
      display: flex; align-items: center; gap: 12px; padding: 12px 20px; background: #f8fafc; border-radius: 12px;
      color: #000000; font-weight: 600; font-size: 0.95rem;
      mat-icon { color: #22c55e; font-size: 22px; width: 22px; height: 22px; } 
    }
    .no-amenities { display: flex; align-items: center; gap: 8px; color: #64748b; font-style: italic; font-size: 0.95rem; mat-icon { font-size: 20px; } }

    /* Detail Cards Layout */
    .details-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px; }
    .detail-card { 
      display: flex; align-items: center; gap: 16px; padding: 20px; background: #f8fafc; 
      border-radius: 20px; border: 1px solid #e2e8f0;
      transition: transform 0.2s;
      &:hover { transform: translateY(-3px); }
    }
    .detail-icon { font-size: 2rem; }
    .detail-label { display: block; font-size: 0.75rem; color: #64748b; margin-bottom: 4px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
    .detail-value { font-weight: 700; color: #000000; margin: 0; font-size: 1.1rem; }

    .sidebar { position: sticky; top: 100px; height: fit-content; }
    .booking-card { 
      padding: 30px; border-radius: 28px !important; border: 1px solid #f1f5f9 !important; 
      box-shadow: 0 20px 25px -5px rgba(0,0,0,0.05) !important; 
    }
    
    .price-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 15px; }
    .price-main { display: flex; align-items: baseline; gap: 4px; }
    .currency { font-size: 1.5rem; font-weight: 700; color: #166534; }
    .amount-prominent { font-size: 2.8rem; font-weight: 900; color: #166534; letter-spacing: -2px; }
    .period-text { color: #64748b; font-size: 1.2rem; font-weight: 500; }
    .security-chip { 
      display: flex; align-items: center; gap: 4px; padding: 6px 12px; background: #fef9c3; 
      border-radius: 8px; color: #854d0e; font-size: 0.8rem; font-weight: 700;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }

    .host-section { margin-bottom: 30px; }
    .host-label { font-size: 0.8rem; color: #94a3b8; font-weight: 700; text-transform: uppercase; margin-bottom: 12px; }
    .host-profile-box { display: flex; align-items: center; gap: 16px; }
    .host-avatar mat-icon { font-size: 56px; width: 56px; height: 56px; color: #cbd5e1; }
    .host-name { font-weight: 800; color: #1e293b; margin: 0; font-size: 1.1rem; }
    .host-phone { 
      font-size: 0.9rem; color: #166534; margin: 0; display: flex; align-items: center; gap: 4px; 
      text-decoration: none; font-weight: 600;
      mat-icon { font-size: 16px; width: 16px; height: 16px; } 
    }

    .action-buttons { display: flex; flex-direction: column; gap: 12px; }
    .book-now-btn { 
      width: 100%; padding: 28px !important; border-radius: 16px !important; 
      background-color: #166534 !important; color: white !important;
      font-weight: 800 !important; font-size: 1.2rem !important;
      transition: all 0.3s !important;
      box-shadow: 0 10px 20px -5px rgba(22, 101, 52, 0.4) !important;
      &:hover:not(:disabled) { background-color: #15803d !important; transform: translateY(-2px); box-shadow: 0 15px 25px -5px rgba(22, 101, 52, 0.5) !important; }
      &:disabled { opacity: 0.6; cursor: not-allowed; }
    }
    .contact-host-btn { 
      width: 100%; padding: 25px !important; border-radius: 16px !important; 
      border: 2px solid #e2e8f0 !important; font-weight: 700 !important; color: #475569 !important;
      mat-icon { margin-right: 8px; }
      &:hover { background: #f8fafc !important; color: #166534 !important; border-color: #166534 !important; }
    }

    .status-msg { 
      margin-top: 20px; padding: 12px; border-radius: 10px; background: #f1f5f9; color: #64748b;
      display: flex; align-items: center; gap: 10px; font-size: 0.85rem; font-weight: 600;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
      &.warning { background: #fee2e2; color: #ef4444; }
    }
    
    .safety-tip { display: flex; align-items: flex-start; gap: 8px; margin-top: 24px; color: #94a3b8; font-size: 0.8rem; mat-icon { font-size: 18px; color: #22c55e; } p { margin: 0; } }

    .mb-30 { margin-bottom: 30px; }
    .mt-30 { margin-top: 30px; }
    .mb-25 { margin-bottom: 25px; }
    .mt-10 { margin-top: 10px; }

    @media (max-width: 1200px) { .content-grid { grid-template-columns: 1fr; gap: 30px; } .sidebar { position: static; } .space-hero-image { height: 400px; } }
  `]
})
export class ListingDetailComponent implements OnInit {
  listing?: Listing;
  reviews: Review[] = [];

  constructor(
    private route: ActivatedRoute,
    private listingService: ListingService,
    private reviewService: ReviewService,
    private authService: AuthService,
    private dialog: MatDialog,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const listingId = +params['id'];
      if (listingId) {
        this.fetchListingDetails(listingId);
        this.fetchListingReviews(listingId);
      }
    });
  }

  private fetchListingDetails(id: number): void {
    this.listingService.getListingById(id).subscribe(listing => {
      this.listing = listing;
    });
  }

  private fetchListingReviews(id: number): void {
    this.reviewService.getListingReviews(id).subscribe(reviews => {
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
    return this.isLoggedIn() && !this.isVendor();
  }

  getBookingBtnText(): string {
    if (!this.isLoggedIn()) return 'Login to Book';
    if (this.isVendor()) return 'Booking Disabled';
    return 'Book Now';
  }

  openBookingDialog(): void {
    if (!this.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    this.dialog.open(BookingDialogComponent, {
      width: '500px',
      data: { listing: this.listing }
    });
  }

  /**
   * Processes dynamic attributes and filters out irrelevant ones for the UI.
   */
  getDynamicAttributes(): { key: string, value: any, icon: string }[] {
    if (!this.listing?.dynamicAttributes) return [];
    
    const attributes = this.parseDynamicAttributes(this.listing.dynamicAttributes);
    
    // We filter out certain internal or irrelevant fields from showing up in the details grid
    const excludedFields = ['fuelType', 'modelYear', 'internalId'];

    return Object.keys(attributes)
      .filter(key => !excludedFields.includes(key))
      .map(key => ({
        key: this.formatAttributeKey(key),
        value: attributes[key],
        icon: this.getAttributeIcon(key)
      }));
  }

  private parseDynamicAttributes(data: any): any {
    if (typeof data === 'string') {
      try {
        return JSON.parse(data);
      } catch (e) {
        console.error('Failed to parse dynamic attributes', e);
        return {};
      }
    }
    return data || {};
  }

  private formatAttributeKey(key: string): string {
    return key.replace(/([A-Z])/g, ' $1').trim();
  }

  getAttributeIcon(key: string): string {
    const attributeKey = key.toLowerCase();
    
    if (attributeKey.includes('seat')) return '🪑';
    if (attributeKey.includes('capacity')) return '👥';
    if (attributeKey.includes('surface')) return '🌿';
    if (attributeKey.includes('occupant')) return '👤';
    if (attributeKey.includes('area')) return '📐';
    if (attributeKey.includes('power')) return '⚡';
    if (attributeKey.includes('floor')) return '🏢';
    if (attributeKey.includes('washroom')) return '🚽';
    
    return '📋';
  }

  getPricingUnit(): string {
    const unit = this.listing?.pricingUnit?.toLowerCase() || 'mo';
    
    switch (unit) {
      case 'hour': return 'hr';
      case 'month': return 'mo';
      default: return unit;
    }
  }

  /**
   * Resolves the primary image for the listing.
   * Falls back to a category-specific default if no image is found.
   */
  getPrimaryImage(): string {
    if (!this.listing) return 'assets/images/placeholder.jpg';

    let imageUrl = '';
    
    if (this.listing.primaryImageUrl) {
      imageUrl = this.listing.primaryImageUrl;
    } else if (this.listing.images && this.listing.images.length > 0) {
      const primaryImage = this.listing.images.find(img => img.isPrimary);
      if (primaryImage) {
        imageUrl = primaryImage.imageUrl;
      }
    }

    if (!imageUrl) {
      return this.getCategoryImage(this.listing.subCategoryName);
    }

    // Handle relative paths from the backend
    if (imageUrl.startsWith('/uploads') || imageUrl.startsWith('/images')) {
      return environment.apiUrl.replace('/api', '') + imageUrl;
    }
    
    return imageUrl;
  }

  private getCategoryImage(subCategory: string): string {
    const categoryName = subCategory?.toLowerCase() || '';
    
    if (categoryName.includes('house') || categoryName.includes('apartment') || categoryName.includes('shop') || categoryName.includes('warehouse')) {
      return '/assets/images/property_bg.png';
    }
    if (categoryName.includes('cricket') || categoryName.includes('football') || categoryName.includes('turf') || categoryName.includes('ground')) {
      return '/assets/images/sports_bg.png';
    }
    
    return '/assets/images/hero_bg.png';
  }

  // TODO: Add support for paginated reviews once the backend API is updated
}
