import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Listing } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-space-card',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    <mat-card class="premium-card space-card" [routerLink]="['/spaces', listing.id]">
      <div class="card-image-wrapper">
        <img [src]="getPrimaryImage()" [alt]="listing.title || 'Listing'" class="card-image"
             (error)="onImageError($event)">
        <div class="category-badge" *ngIf="listing?.subCategoryName">{{ listing.subCategoryName }}</div>
        <div class="price-tag" *ngIf="listing?.basePrice">
          <span class="amount">{{ listing.basePrice | currency:'INR':'symbol':'1.0-0' }}</span>
          <span class="period">/{{ getPricingUnit() }}</span>
        </div>
      </div>
      
      <mat-card-content class="card-content">
        <div class="title-row">
          <h3 class="space-title">{{ listing.title || 'Untitled Listing' }}</h3>
          <div class="rating-badge" *ngIf="listing?.reviewCount && listing.reviewCount > 0">
            <mat-icon>star</mat-icon>
            <span>{{ listing.averageRating | number:'1.1-1' }}</span>
          </div>
        </div>

        <p class="location">
          <mat-icon>location_on</mat-icon>
          {{ listing.city || 'Location not available' }}{{ listing.state ? ', ' + listing.state : '' }}
        </p>
        
        <div class="status-row" *ngIf="!listing?.reviewCount">
          <span class="new-tag"><mat-icon>verified</mat-icon> New Listing</span>
        </div>
        
        <div class="details" *ngIf="listing?.dynamicAttributes">
          <span *ngIf="listing.dynamicAttributes['area']"><mat-icon>square_foot</mat-icon>{{ listing.dynamicAttributes['area'] }} sqft</span>
          <span *ngIf="listing.dynamicAttributes['capacity']"><mat-icon>people</mat-icon>{{ listing.dynamicAttributes['capacity'] }} Max</span>
        </div>
      </mat-card-content>

      <mat-card-actions class="card-actions">
        <button mat-flat-button color="primary">View Details</button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .space-card {
      height: 100%;
      cursor: pointer;
      border-radius: 20px !important;
      overflow: hidden;
      border: 1px solid var(--border-color) !important;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      background: var(--card-bg) !important;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03) !important;
    }
    .space-card:hover {
      transform: translateY(-10px);
      box-shadow: var(--hover-shadow) !important;
      border-color: var(--primary-color) !important;
    }

    .card-image-wrapper {
      position: relative;
      height: 240px;
      overflow: hidden;
    }
    .card-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s ease;
    }
    .space-card:hover .card-image {
      transform: scale(1.08);
    }
    .category-badge {
      position: absolute;
      top: 20px;
      left: 20px;
      background: var(--card-bg);
      backdrop-filter: blur(4px);
      padding: 6px 14px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 800;
      color: var(--primary-color);
      box-shadow: var(--card-shadow);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .price-tag {
      position: absolute;
      bottom: 20px;
      right: 20px;
      background: var(--primary-color);
      color: #ffffff;
      padding: 8px 16px;
      border-radius: 14px;
      font-weight: 800;
      box-shadow: var(--card-shadow);
      .amount { font-size: 1.25rem; }
      .period { font-size: 0.8rem; opacity: 0.9; margin-left: 2px; }
    }
    .card-content {
      padding: 24px;
      flex-grow: 1;
    }
    .title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
      gap: 12px;
    }
    .space-title {
      font-size: 1.35rem;
      font-weight: 800;
      margin: 0;
      color: var(--title-color);
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .rating-badge {
      display: flex;
      align-items: center;
      gap: 4px;
      background: var(--accent-color);
      color: var(--title-color);
      padding: 4px 8px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 0.9rem;
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: var(--title-color); }
    }
    .location {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--text-muted);
      font-size: 0.95rem;
      margin-bottom: 20px;
      font-weight: 500;
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--text-muted); }
    }
    .status-row { margin-bottom: 16px; }
    .new-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: var(--success-bg);
      color: var(--success-text);
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 700;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }
    .details {
      display: flex;
      gap: 20px;
      font-size: 0.9rem;
      color: var(--text-color);
      margin-bottom: 10px;
      span { display: flex; align-items: center; gap: 6px; font-weight: 500; }
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--primary-color); }
    }
    .card-actions {
      padding: 0 24px 24px;
      button { 
        width: 100%; 
        border-radius: 12px !important; 
        padding: 24px !important;
        font-weight: 700 !important;
        font-size: 1rem !important;
        letter-spacing: 0.5px;
      }
    }
  `]
})
export class SpaceCardComponent {
  @Input() listing!: Listing;

  getPrimaryImage(): string {
    if (!this.listing) return '/assets/images/hero_bg.png';

    let url = '';
    if (this.listing.primaryImageUrl) {
      url = this.listing.primaryImageUrl;
    } else if (this.listing.images && this.listing.images.length > 0) {
      const primary = this.listing.images.find(img => img.isPrimary);
      if (primary) url = primary.imageUrl;
    }

    if (!url) return this.getCategoryImage(this.listing.subCategoryName);

    if (url.startsWith('/uploads') || url.startsWith('/images')) {
      return environment.apiUrl.replace('/api', '') + url;
    }
    return url;
  }

  getPricingUnit(): string {
    const unit = this.listing.pricingUnit?.toLowerCase() || 'mo';
    if (unit === 'hour') return 'hr';
    if (unit === 'month') return 'mo';
    return unit;
  }

  onImageError(event: Event) {
    (event.target as HTMLImageElement).src = '/assets/images/hero_bg.png';
  }

  getCategoryImage(subCategory: string): string {
    const sc = subCategory?.toLowerCase() || '';
    if (sc.includes('house') || sc.includes('apartment') || sc.includes('shop') || sc.includes('warehouse')) {
      return '/assets/images/property_bg.png';
    }
    if (sc.includes('cricket') || sc.includes('football') || sc.includes('turf') || sc.includes('ground')) {
      return '/assets/images/sports_bg.png';
    }
    return '/assets/images/hero_bg.png';
  }
}
