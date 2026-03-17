import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ListingService } from '../../core/services/listing.service';
import { CategoryService } from '../../core/services/category.service';
import { Listing, Category } from '../../core/models';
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
          <h1 class="animate-fade-in">Rent Anything, Anywhere.</h1>
          <p class="animate-fade-in" style="animation-delay: 0.2s">Properties, Sports Grounds & more – Your one-stop rental hub.</p>
          
          <div class="search-bar animate-fade-in" style="animation-delay: 0.4s">
            <mat-form-field appearance="outline">
              <mat-label>Where are you looking?</mat-label>
              <input matInput [(ngModel)]="searchCity" placeholder="Enter City">
              <mat-icon matPrefix>location_on</mat-icon>
            </mat-form-field>

            <button mat-flat-button color="accent" class="search-btn" (click)="onSearch()">
              <mat-icon>search</mat-icon>
              Find Space
            </button>
          </div>
        </div>
      </section>

      <!-- Featured Listings -->
      <section class="section-padding">
        <div class="container">
          <div class="section-header">
            <h2>Recently Added</h2>
            <p>Explore the latest listings on RentSpace.</p>
          </div>
          
          <div *ngIf="isLoading" class="loading-state">
            <mat-spinner diameter="48" style="margin: 0 auto;"></mat-spinner>
            <p>Fetching latest rentals...</p>
          </div>

          <div *ngIf="error && !isLoading" class="empty-state" style="text-align: center; padding: 40px;">
            <mat-icon style="font-size: 48px; width: 48px; height: 48px; color: #ccc;">inventory_2</mat-icon>
            <p>No listings found. Be the first to list!</p>
          </div>

          <div class="grid-container grid-3" *ngIf="!isLoading && !error && featuredListings.length > 0">
            <app-space-card *ngFor="let listing of featuredListings" [listing]="listing"></app-space-card>
          </div>

          <div class="view-all">
            <button mat-flat-button color="primary" class="view-all-btn" routerLink="/spaces">Browse All Categories</button>
          </div>
        </div>
      </section>

      <!-- Categories Tiles -->
      <section class="section-padding bg-light">
        <div class="container">
          <div class="section-header">
            <h2>Explore by Category</h2>
          </div>
          <div class="grid-container grid-3">
             <div class="category-tile premium-card" *ngFor="let cat of categories" (click)="browseCategory(cat)">
                <mat-icon>{{ getCategoryIcon(cat.name) }}</mat-icon>
                <span>{{ cat.name }}</span>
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
              <h3>Choose Category</h3>
              <p>Select from Properties or Sports to find exactly what you need.</p>
            </div>
            <div class="step-card">
              <div class="step-icon">2</div>
              <h3>Book Instantly</h3>
              <p>Check availability and book by hour, day, or month depending on the category.</p>
            </div>
            <div class="step-card">
              <div class="step-icon">3</div>
              <h3>Enjoy</h3>
              <p>Get ready for your rental experience with RentSpace's verified listings.</p>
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
      padding: 10px 20px;
      border-radius: 12px;
      display: flex;
      gap: 15px;
      max-width: 600px;
      margin: 0 auto;
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
      mat-form-field { flex: 1; }
      ::ng-deep .mat-mdc-text-field-wrapper { background: white !important; }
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
      padding: 40px;
      cursor: pointer;
      text-align: center;
      transition: all 0.3s ease;
      mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 15px; color: var(--primary-color); }
      span { font-size: 1.2rem; font-weight: 700; }
    }
    .category-tile:hover { transform: translateY(-5px); border-color: var(--primary-color); background: white; }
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
      .search-bar { flex-direction: column; height: auto; padding: 20px; }
      .search-btn { width: 100%; }
    }
  `]
})
export class HomeComponent implements OnInit {
  private listingService = inject(ListingService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);

  featuredListings: Listing[] = [];
  categories: Category[] = [];
  searchCity = '';
  isLoading = true;
  error = false;

  ngOnInit() {
    this.loadFeatured();
    this.loadCategories();
  }

  loadFeatured() {
    this.listingService.getListings({ pageSize: 6 }).subscribe({
      next: (res) => {
        // Filter out incomplete listings (must have title, image, and city)
        this.featuredListings = (res.data || []).filter((item: Listing) => 
          item.title && 
          (item.primaryImageUrl || (item.images && item.images.length > 0)) && 
          item.city
        );
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.error = true;
      }
    });
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe(res => {
      this.categories = res.filter(c => c.name.toLowerCase() !== 'vehicles');
    });
  }

  onSearch() {
    this.router.navigate(['/spaces'], {
      queryParams: { city: this.searchCity }
    });
  }

  browseCategory(cat: Category) {
    // Navigate to spaces and let it handle stage 2
    this.router.navigate(['/spaces']);
  }

  getCategoryIcon(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('property')) return 'home_work';
    if (n.includes('sport')) return 'sports_soccer';
    if (n.includes('vehicle')) return 'directions_car';
    return 'category';
  }
}

