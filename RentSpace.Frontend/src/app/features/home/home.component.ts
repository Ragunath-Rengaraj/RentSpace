import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SpaceService } from '../../core/services/space.service';
import { Space, SpaceCategory } from '../../core/models';
import { SpaceCardComponent } from '../../shared/components/space-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    SpaceCardComponent
  ],
  template: `
    <div class="home-container">
      <!-- Hero Section -->
      <section class="hero primary-gradient">
        <div class="container hero-content">
          <h1 class="animate-fade-in">Find Your Perfect Rental Space</h1>
          <p class="animate-fade-in" style="animation-delay: 0.2s">Houses, Apartments, Offices & more – all in one place.</p>
          
          <div class="search-bar animate-fade-in" style="animation-delay: 0.4s">
            <mat-form-field appearance="outline">
              <mat-label>Where are you looking?</mat-label>
              <input matInput [(ngModel)]="searchCity" placeholder="Enter City">
              <mat-icon matPrefix>location_on</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Category</mat-label>
              <mat-select [(ngModel)]="searchCategory">
                <mat-option value="">All Categories</mat-option>
                <mat-option *ngFor="let cat of categories" [value]="cat">{{ cat }}</mat-option>
              </mat-select>
              <mat-icon matPrefix>category</mat-icon>
            </mat-form-field>

            <button mat-flat-button color="accent" class="search-btn" (click)="onSearch()">
              <mat-icon>search</mat-icon>
              Search
            </button>
          </div>
        </div>
      </section>

      <!-- Featured Spaces -->
      <section class="section-padding">
        <div class="container">
          <div class="section-header">
            <h2>Featured Spaces</h2>
            <p>Handpicked properties just for you.</p>
          </div>
          
          <div *ngIf="isLoadingSpaces" class="loading-state">
            <mat-spinner diameter="48" style="margin: 0 auto;"></mat-spinner>
            <p>Loading the latest spaces...</p>
          </div>

          <div *ngIf="spacesError && !isLoadingSpaces" class="empty-state" style="text-align: center; padding: 40px;">
            <mat-icon style="font-size: 48px; width: 48px; height: 48px; color: #ccc;">home_work</mat-icon>
            <p>No spaces available yet. Check back soon!</p>
          </div>

          <div class="grid-container grid-3" *ngIf="!isLoadingSpaces && !spacesError && featuredSpaces.length > 0">
            <app-space-card *ngFor="let space of featuredSpaces" [space]="space"></app-space-card>
          </div>

          <div class="view-all">
            <button mat-flat-button color="primary" class="view-all-btn" routerLink="/spaces">View All Spaces</button>
          </div>
        </div>
      </section>

      <!-- Categories Tiles -->
      <section class="section-padding bg-light">
        <div class="container">
          <div class="section-header">
            <h2>Explore by Category</h2>
          </div>
          <div class="grid-container grid-3 grid-4">
             <div class="category-tile premium-card" *ngFor="let cat of categories" (click)="searchByCategory(cat)">
                <mat-icon>{{ getCategoryIcon(cat) }}</mat-icon>
                <span>{{ cat }}</span>
             </div>
          </div>
        </div>
      </section>

      <!-- How It Works -->
      <section class="section-padding">
        <div class="container">
          <div class="section-header">
            <h2>How It Works</h2>
          </div>
          <div class="grid-container grid-3">
            <div class="step-card">
              <div class="step-icon">1</div>
              <h3>Browse</h3>
              <p>Explore hundreds of listings with detailed info and high-quality images.</p>
            </div>
            <div class="step-card">
              <div class="step-icon">2</div>
              <h3>Book</h3>
              <p>Directly book your preferred space and connect with vendors.</p>
            </div>
            <div class="step-card">
              <div class="step-icon">3</div>
              <h3>Move In</h3>
              <p>Sign the digital agreement and get ready for your new home or office!</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-container {}
    .hero {
      color: white;
      padding: 100px 0;
      text-align: center;
      h1 { font-size: 3.5rem; font-weight: 800; margin-bottom: 20px; }
      p { font-size: 1.2rem; opacity: 0.9; margin-bottom: 40px; }
    }
    .search-bar {
      background: white;
      padding: 20px;
      border-radius: 12px;
      display: flex;
      gap: 15px;
      max-width: 900px;
      margin: 0 auto;
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
      mat-form-field { flex: 1; }
      ::ng-deep .mat-mdc-text-field-wrapper { background: #f8f9fa !important; }
    }
    .search-btn {
      height: 56px;
      padding: 0 30px;
      border-radius: 8px;
      font-size: 1.1rem;
      font-weight: 600;
    }
    .section-header {
      text-align: center;
      margin-bottom: 50px;
      h2 { font-size: 2.5rem; font-weight: 700; color: var(--primary-color); }
      p { color: #6c757d; }
    }
    .view-all {
      text-align: center;
      margin-top: 40px;
    }
    .view-all-btn {
      padding: 0 40px;
      height: 48px;
      color: white !important;
      font-weight: 600;
      border-radius: 8px;
    }
    .bg-light { background: #f1f3f5; }
    .category-tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 30px;
      cursor: pointer;
      text-align: center;
      mat-icon { font-size: 40px; width: 40px; height: 40px; margin-bottom: 15px; color: var(--primary-color); }
      span { font-weight: 600; }
    }
    .step-card {
      text-align: center;
      padding: 20px;
      .step-icon {
        width: 60px;
        height: 60px;
        background: var(--primary-color);
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        font-weight: 700;
        margin: 0 auto 20px;
      }
    }
    .loading-state { text-align: center; padding: 40px; color: #6c757d; }
    @media (max-width: 768px) {
      .hero h1 { font-size: 2.5rem; }
      .search-bar { flex-direction: column; }
    }
  `]
})
export class HomeComponent implements OnInit {
  featuredSpaces: Space[] = [];
  categories = Object.values(SpaceCategory);
  searchCity = '';
  searchCategory = '';
  isLoadingSpaces = true;
  spacesError = false;

  constructor(private spaceService: SpaceService, private router: Router) { }

  ngOnInit() {
    this.spaceService.getSpaces({ pageSize: 6, pageNumber: 1 }).subscribe({
      next: (response: any) => {
        this.featuredSpaces = response?.data || response || [];
        this.isLoadingSpaces = false;
      },
      error: (err) => {
        console.error('Failed to load featured spaces:', err);
        this.isLoadingSpaces = false;
        this.spacesError = true;
      }
    });
  }

  onSearch() {
    this.router.navigate(['/spaces'], {
      queryParams: { city: this.searchCity, category: this.searchCategory }
    });
  }

  searchByCategory(cat: string) {
    this.router.navigate(['/spaces'], { queryParams: { category: cat } });
  }

  getCategoryIcon(cat: string): string {
    switch (cat) {
      case SpaceCategory.House: return 'home';
      case SpaceCategory.Apartment: return 'apartment';
      case SpaceCategory.Office: return 'work';
      case SpaceCategory.Warehouse: return 'warehouse';
      case SpaceCategory.Shop: return 'shopping_bag';
      default: return 'business';
    }
  }
}
