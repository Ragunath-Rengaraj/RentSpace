import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Space } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-space-card',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    <mat-card class="premium-card space-card" [routerLink]="['/spaces', space.spaceId]">
      <div class="card-image-wrapper">
        <img [src]="getPrimaryImage()" [alt]="space.title" class="card-image">
        <div class="category-badge">{{ space.category }}</div>
        <div class="price-tag">
          <span class="amount">{{ space.rentAmount | currency:'INR':'symbol':'1.0-0' }}</span>
          <span class="period">/mo</span>
        </div>
      </div>
      
      <mat-card-content class="card-content">
        <h3 class="space-title">{{ space.title }}</h3>
        <p class="location">
          <mat-icon>location_on</mat-icon>
          {{ space.city }}, {{ space.state }}
        </p>
        
        <div class="details">
          <span><mat-icon>square_foot</mat-icon>{{ space.areaSqFt }} sqft</span>
          <span><mat-icon>people</mat-icon>{{ space.maxOccupants }} Max</span>
        </div>

        <div class="rating" *ngIf="space.reviewCount > 0">
           <mat-icon class="star">star</mat-icon>
           <span>{{ space.averageRating | number:'1.1-1' }} ({{ space.reviewCount }})</span>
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
    }
    .card-image-wrapper {
      position: relative;
      height: 200px;
      overflow: hidden;
    }
    .card-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: var(--transition);
    }
    .space-card:hover .card-image {
      transform: scale(1.1);
    }
    .category-badge {
      position: absolute;
      top: 15px;
      left: 15px;
      background: rgba(255,255,255,0.9);
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--primary-color);
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    .price-tag {
      position: absolute;
      bottom: 15px;
      right: 15px;
      background: var(--accent-color);
      color: white;
      padding: 6px 12px;
      border-radius: 8px;
      font-weight: 700;
      .currency { font-size: 0.8rem; vertical-align: top; }
      .amount { font-size: 1.2rem; }
      .period { font-size: 0.7rem; opacity: 0.8; }
    }
    .card-content {
      padding: 20px;
    }
    .space-title {
      font-size: 1.2rem;
      font-weight: 700;
      margin: 0 0 10px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .location {
      display: flex;
      align-items: center;
      gap: 5px;
      color: #6c757d;
      font-size: 0.9rem;
      margin-bottom: 15px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }
    .details {
      display: flex;
      gap: 20px;
      font-size: 0.85rem;
      color: #495057;
      margin-bottom: 15px;
      span { display: flex; align-items: center; gap: 4px; }
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: var(--primary-color); }
    }
    .rating {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 0.9rem;
      .star { color: #ffc107; font-size: 18px; width: 18px; height: 18px; }
    }
    .card-actions {
      padding: 0 20px 20px;
      button { width: 100%; border-radius: 8px; }
    }
  `]
})
export class SpaceCardComponent {
  @Input() space!: Space;

  getPrimaryImage(): string {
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
