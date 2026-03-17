import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCardModule } from '@angular/material/card';
import { ListingService } from '../../../core/services/listing.service';
import { CategoryService } from '../../../core/services/category.service';
import { Listing, Category, SubCategory, SpaceStatus } from '../../../core/models';
import { SpaceCardComponent } from '../../../shared/components/space-card.component';
import { animate, style, transition, trigger } from '@angular/animations';

type ViewStage = 'categories' | 'subcategories' | 'listings';

@Component({
  selector: 'app-space-list',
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
    MatPaginatorModule,
    MatProgressBarModule,
    MatCardModule,
    SpaceCardComponent
  ],
  animations: [
    trigger('fadeInTranslate', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('400ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ],
  template: `
    <div class="space-list-page container">
      <!-- Stage 1: Categories Selection -->
      <div *ngIf="viewStage === 'categories'" class="stage-container landing-overhaul" @fadeInTranslate>
        
        <!-- Hero Section -->
        <div class="hero-section">
          <div class="hero-overlay"></div>
          <div class="hero-content">
            <h1 class="hero-title">What are you looking for?</h1>
            <p class="hero-subtitle">Book turfs, courts, pools, or find your perfect rental home today.</p>
            
            <div class="search-container">
              <div class="search-box">
                <mat-icon class="search-icon">search</mat-icon>
                <input type="text" placeholder="Search for spaces, turfs, pools..." class="search-input">
                <button class="search-btn">Find Space</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Category Grid -->
        <div class="category-section-container container">
          <div class="category-grid-overhaul">
            <div *ngFor="let cat of categories" class="category-card-overhaul" (click)="selectCategory(cat)"
                 [style.background-image]="'url(' + getCategoryBg(cat.name) + ')'">
              <div class="card-overlay"></div>
              <div class="card-info">
                <mat-icon class="cat-icon">{{ getCategoryIcon(cat.name) }}</mat-icon>
                <h3 class="category-title">{{ cat.name }}</h3>
                <p class="category-desc">{{ getCategoryDescription(cat.name) }}</p>
                <button class="explore-btn">Explore <mat-icon>arrow_forward</mat-icon></button>
              </div>
            </div>
          </div>
        </div>

        <!-- Trust / Stats Bar -->
        <div class="stats-bar">
          <div class="container stats-flex">
            <div class="stat-item">
              <span class="stat-icon">🏟️</span>
              <div class="stat-text">
                <span class="stat-value">50+</span>
                <span class="stat-label">Sports Venues</span>
              </div>
            </div>
            <div class="stat-item">
              <span class="stat-icon">🏠</span>
              <div class="stat-text">
                <span class="stat-value">200+</span>
                <span class="stat-label">Properties</span>
              </div>
            </div>
            <div class="stat-item">
              <span class="stat-icon">📅</span>
              <div class="stat-text">
                <span class="stat-value">1000+</span>
                <span class="stat-label">Bookings Done</span>
              </div>
            </div>
            <div class="stat-item">
              <span class="stat-icon">⭐</span>
              <div class="stat-text">
                <span class="stat-value">4.8</span>
                <span class="stat-label">Avg Rating</span>
              </div>
            </div>
          </div>
        </div>

        <!-- How It Works -->
        <div class="how-it-works container">
          <h2 class="section-title">How It Works</h2>
          <div class="steps-grid">
            <div class="step-card">
              <div class="step-icon-box">🔍</div>
              <h3 class="step-title">Browse a Space</h3>
              <p class="step-desc">Explore results and find the perfect spot based on your needs.</p>
            </div>
            <div class="step-card">
              <div class="step-icon-box">📅</div>
              <h3 class="step-title">Pick a Slot</h3>
              <p class="step-desc">Check real-time availability and select your preferred timing.</p>
            </div>
            <div class="step-card">
              <div class="step-icon-box">✅</div>
              <h3 class="step-title">Confirm & Play</h3>
              <p class="step-desc">Book instantly and receive immediate confirmation for your slot.</p>
            </div>
          </div>
        </div>

      </div>

      <!-- Stage 2: Subcategories Selection -->
      <div *ngIf="viewStage === 'subcategories'" class="stage-container" @fadeInTranslate>
        
        <!-- Subcategory Hero Strip -->
        <div class="subcategory-hero-strip">
          <div class="container hero-strip-content">
            <button class="back-link" (click)="resetToCategories()">
              <mat-icon>arrow_back</mat-icon> Back to Categories
            </button>
            <h1 class="hero-strip-title">Explore {{ selectedCategory?.name }}</h1>
            <p class="hero-strip-subtitle">Pick your sport and find available venues near you 🏆⚽🏏</p>
          </div>
        </div>

        <div class="subcategory-grid container">
          <div *ngFor="let sub of subcategories" class="subcategory-card-overhaul" (click)="selectSubCategory(sub)"
               [style.background-image]="'url(' + getSubCategoryBg(sub.name) + ')'">
            <div class="subcategory-overlay"></div>
            <div class="subcategory-info">
              <span class="subcategory-emoji">{{ getSubCategoryEmoji(sub.name) }}</span>
              <h3 class="subcategory-title-overhaul">{{ sub.name }}</h3>
              <div class="booking-pill">
                <mat-icon>schedule</mat-icon>
                <span>Hourly Booking</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Stage 3: Listings Grid -->
      <div *ngIf="viewStage === 'listings'" class="listings-layout" @fadeInTranslate>
        <div class="filters-sidebar">
           <!-- Breadcrumb navigation -->
           <div class="breadcrumb-container">
             <div class="breadcrumb">
               <span class="breadcrumb-link" (click)="resetToCategories()">Categories</span>
               <mat-icon class="breadcrumb-sep">chevron_right</mat-icon>
               <span class="breadcrumb-link" (click)="backToSubCategories()">{{ selectedCategory?.name }}</span>
               <mat-icon class="breadcrumb-sep">chevron_right</mat-icon>
               <span class="breadcrumb-active">{{ selectedSubCategory?.name }}</span>
             </div>
           </div>

          <mat-card class="filter-card premium-shadow">
            <mat-card-content>
              <div class="filter-header">
                <mat-icon>tune</mat-icon>
                <h3 class="filter-title">Filter Results</h3>
              </div>
              
              <div class="filter-group">
                <mat-label class="filter-label">City</mat-label>
                <mat-form-field appearance="outline" class="filter-field modern-input-field">
                  <input matInput [(ngModel)]="filters.city" (ngModelChange)="onFilterChange()" placeholder="Enter city name...">
                  <mat-icon matSuffix>location_on</mat-icon>
                </mat-form-field>
              </div>

              <div class="filter-group">
                <mat-label class="filter-label">Price Range</mat-label>
                <div class="price-range-grid">
                   <mat-form-field appearance="outline" class="filter-field modern-input-field">
                      <input matInput type="number" [(ngModel)]="filters.minPrice" (ngModelChange)="onFilterChange()" placeholder="Min (₹)">
                   </mat-form-field>
                   <mat-form-field appearance="outline" class="filter-field modern-input-field">
                      <input matInput type="number" [(ngModel)]="filters.maxPrice" (ngModelChange)="onFilterChange()" placeholder="Max (₹)">
                   </mat-form-field>
                </div>
              </div>

              <button mat-flat-button class="apply-btn" (click)="loadListings()">
                Apply Filters
              </button>

              <div class="reset-container">
                <button mat-button class="reset-link-btn" (click)="clearFilters()">
                  <mat-icon>restart_alt</mat-icon>
                  Reset All Filters
                </button>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="content-area-results">
          <div class="results-header" *ngIf="!loading">
            <h2>{{ selectedSubCategory?.name }}</h2>
            <span class="results-count">Showing {{ listings.length }} {{ listings.length === 1 ? 'result' : 'results' }}</span>
          </div>

          <mat-progress-bar mode="indeterminate" *ngIf="loading"></mat-progress-bar>

          <div class="grid-container grid-2 grid-3" *ngIf="!loading && listings.length > 0">
             <app-space-card *ngFor="let listing of listings" [listing]="listing"></app-space-card>
          </div>

          <div class="no-results" *ngIf="!loading && listings.length === 0">
             <mat-icon>sentiment_dissatisfied</mat-icon>
             <p>No listings found for this category yet.</p>
             <button mat-flat-button color="primary" (click)="backToSubCategories()">Explore Other Categories</button>
          </div>

          <mat-paginator [length]="totalCount"
                         [pageSize]="filters.pageSize"
                         [pageSizeOptions]="[6, 12, 24]"
                         (page)="onPageChange($event)">
          </mat-paginator>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }

    .space-list-page { 
      padding-bottom: 80px; 
      min-height: 100vh;
      background: #ffffff;
    }

    /* Hero Section Overhaul */
    .hero-section {
      height: 500px;
      position: relative;
      background-image: url('/assets/images/hero_bg.png');
      background-size: cover;
      background-position: center;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      margin: 0 -20px 60px -20px;
    }
    .hero-overlay {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(to bottom, rgba(15, 23, 42, 0.7), rgba(15, 23, 42, 0.3));
    }
    .hero-content {
      position: relative;
      z-index: 2;
      color: white;
      max-width: 800px;
      padding: 0 20px;
    }
    .hero-title {
      font-size: 3.5rem;
      font-weight: 900;
      margin-bottom: 16px;
      color: white;
      text-shadow: 0 4px 12px rgba(0,0,0,0.3);
    }
    .hero-subtitle {
      font-size: 1.25rem;
      font-weight: 500;
      margin-bottom: 40px;
      opacity: 0.9;
      color: white;
    }

    /* Search Bar */
    .search-container {
      display: flex;
      justify-content: center;
    }
    .search-box {
      background: white;
      padding: 5px;
      border-radius: 50px;
      display: flex;
      align-items: center;
      width: 100%;
      max-width: 600px;
      box-shadow: 0 15px 35px rgba(0,0,0,0.2);
    }
    .search-icon { color: #64748b; margin-left: 15px; }
    .search-input {
      flex: 1;
      border: none;
      outline: none;
      padding: 12px 15px;
      font-size: 1rem;
      color: #1e293b;
      background: transparent;
    }
    .search-btn {
      background: #166534;
      color: white;
      border: none;
      padding: 12px 30px;
      border-radius: 50px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.3s;
      white-space: nowrap;
    }
    .search-btn:hover { background: #15803d; }

    /* Category Overhaul */
    .category-section-container { margin-top: -100px; position: relative; z-index: 10; }
    .category-grid-overhaul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 30px;
      margin-bottom: 60px;
    }
    .category-card-overhaul {
      height: 400px;
      border-radius: 24px;
      background-size: cover;
      background-position: center;
      position: relative;
      overflow: hidden;
      cursor: pointer;
      display: flex;
      align-items: flex-end;
      padding: 40px;
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 20px 40px rgba(0,0,0,0.2);
    }
    .card-overlay {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.9) 100%);
    }
    .card-info { position: relative; z-index: 2; color: white; text-align: left; width: 100%; }
    .cat-icon { font-size: 40px; width: 40px; height: 40px; margin-bottom: 12px; color: white; }
    .category-title { font-size: 2rem; font-weight: 800; margin: 0 0 8px; color: white; }
    .category-desc { font-size: 1rem; opacity: 0.8; margin-bottom: 24px; color: white; }
    .explore-btn {
      background: rgba(255,255,255,0.2);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.3);
      color: white;
      padding: 10px 24px;
      border-radius: 50px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
      width: fit-content;
      cursor: pointer;
    }
    .category-card-overhaul:hover { transform: translateY(-12px); box-shadow: 0 30px 60px rgba(0,0,0,0.2); }
    .category-card-overhaul:hover .explore-btn { background: white; color: #166534; }

    /* Stats Bar */
    .stats-bar { 
      background: #f8fafc; 
      padding: 80px 0; 
      margin: 80px -20px; 
      border-top: 1px solid #e2e8f0; 
      border-bottom: 1px solid #e2e8f0; 
    }
    .stats-flex { 
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 40px;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }
    .stat-item { 
      display: flex; 
      flex-direction: column;
      align-items: center; 
      text-align: center;
      gap: 15px; 
      padding: 20px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
    }
    .stat-icon { font-size: 2.5rem; }
    .stat-text { display: flex; flex-direction: column; }
    .stat-value { font-size: 2rem; font-weight: 900; color: #166534; }
    .stat-label { font-size: 0.9rem; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }

    /* How It Works */
    .how-it-works { padding: 40px 0 100px; }
    .section-title { text-align: center; font-size: 2.5rem; font-weight: 900; color: #0f172a; margin-bottom: 60px; }
    .steps-grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
      gap: 30px; 
    }
    .step-card { 
      text-align: center; 
      padding: 50px 30px; 
      background: white;
      border-radius: 24px;
      border: 1px solid #f1f5f9;
      box-shadow: 0 10px 20px rgba(0,0,0,0.05);
      transition: transform 0.3s;
    }
    .step-card:hover { transform: translateY(-5px); }
    .step-icon-box { 
      width: 80px;
      height: 80px;
      background: #f0fdf4;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.5rem; 
      margin: 0 auto 30px; 
    }
    .step-title { font-size: 1.5rem; font-weight: 800; color: #0f172a; margin-bottom: 15px; }
    .step-desc { color: #64748b; line-height: 1.6; font-size: 1.05rem; }

    .subcategory-hero-strip {
      background: linear-gradient(135deg, #166534 0%, #15803d 100%);
      padding: 60px 0;
      margin: 0 -20px 60px -20px;
      color: white;
      text-align: left;
    }
    .hero-strip-content { position: relative; }
    .hero-strip-title { font-size: 2.5rem; font-weight: 900; margin: 20px 0 10px; color: white; }
    .hero-strip-subtitle { font-size: 1.1rem; opacity: 0.9; color: white; }
    .back-link {
      background: rgba(255,255,255,0.1);
      border: 1px solid rgba(255,255,255,0.2);
      color: white;
      padding: 8px 16px;
      border-radius: 50px;
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
    }
    .back-link:hover { background: rgba(255,255,255,0.2); transform: translateX(-5px); }

    .subcategory-grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); 
      gap: 30px; 
      padding-bottom: 60px;
    }
    .subcategory-card-overhaul {
      height: 250px;
      border-radius: 20px;
      background-size: cover;
      background-position: center;
      position: relative;
      overflow: hidden;
      cursor: pointer;
      display: flex;
      align-items: flex-end;
      padding: 30px;
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 10px 20px rgba(0,0,0,0.1);
    }
    .subcategory-overlay {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(to bottom, transparent 20%, rgba(0,0,0,0.85) 100%);
    }
    .subcategory-info { position: relative; z-index: 2; color: white; width: 100%; transition: transform 0.3s; }
    .subcategory-emoji { font-size: 2rem; display: block; margin-bottom: 8px; }
    .subcategory-title-overhaul { font-size: 1.5rem; font-weight: 800; margin: 0 0 16px; color: white; }
    .booking-pill {
      background: #22c55e;
      color: white;
      padding: 6px 14px;
      border-radius: 50px;
      font-size: 0.8rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 6px;
      width: fit-content;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      box-shadow: 0 4px 10px rgba(34, 197, 94, 0.3);
    }
    .subcategory-card-overhaul:hover { transform: translateY(-10px); box-shadow: 0 20px 40px rgba(0,0,0,0.2); }
    .subcategory-card-overhaul:hover .subcategory-info { transform: translateY(-5px); }
    .subcategory-card-overhaul:hover { background-size: 110%; } /* Zoom effect on background */

    .listings-layout { display: grid; grid-template-columns: 320px 1fr; gap: 40px; max-width: 1400px; margin: 40px auto 0; padding: 0 20px; }
    
    .breadcrumb-container { margin-bottom: 24px; padding: 0 5px; }
    .breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; color: #64748b; font-weight: 500; }
    .breadcrumb-link { cursor: pointer; transition: color 0.2s; }
    .breadcrumb-link:hover { color: #166534; text-decoration: underline; }
    .breadcrumb-sep { font-size: 16px; width: 16px; height: 16px; color: #cbd5e1; }
    .breadcrumb-active { color: #166534; font-weight: 700; cursor: default; }

    .filter-card { 
      padding: 10px; 
      border-radius: 20px !important; 
      background: white !important;
      border: 1px solid #f1f5f9 !important;
      position: sticky;
      top: 100px;
      box-shadow: 0 10px 30px -10px rgba(0,0,0,0.1) !important;
    }
    
    .filter-header { 
      display: flex; 
      align-items: center; 
      gap: 12px; 
      margin-bottom: 30px; 
      padding-bottom: 15px;
      border-bottom: 1px solid #f8fafc;
      color: #166534; 
    }
    .filter-title { margin: 0; font-weight: 800; font-size: 1.15rem; letter-spacing: -0.5px; }

    .filter-group { margin-bottom: 30px; }
    .filter-label { 
      display: block; 
      font-size: 0.75rem; 
      font-weight: 800; 
      color: #94a3b8; 
      margin-bottom: 12px; 
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* Target Angular Material overrides for clean white background */
    ::ng-deep .filter-field .mat-mdc-text-field-wrapper {
      background-color: white !important;
      transition: all 0.2s ease;
    }
    ::ng-deep .filter-field .mdc-notched-outline__leading,
    ::ng-deep .filter-field .mdc-notched-outline__notch,
    ::ng-deep .filter-field .mdc-notched-outline__trailing {
      border-color: #e2e8f0 !important;
    }
    ::ng-deep .filter-field.mat-focused .mdc-notched-outline__leading,
    ::ng-deep .filter-field.mat-focused .mdc-notched-outline__notch,
    ::ng-deep .filter-field.mat-focused .mdc-notched-outline__trailing {
      border-color: #166534 !important;
      border-width: 2px !important;
    }
    ::ng-deep .filter-field input::placeholder {
      color: #cbd5e1 !important;
      font-weight: 400;
    }
    ::ng-deep .filter-field input {
      color: #1e293b !important;
      font-weight: 500 !important;
    }

    .modern-input-field { width: 100%; }
    .price-range-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    
    .apply-btn { 
      width: 100%; 
      background-color: #166534 !important;
      color: white !important;
      padding: 12px !important; 
      font-weight: 800 !important; 
      border-radius: 14px !important;
      margin-top: 5px;
      box-shadow: 0 10px 20px -5px rgba(22, 101, 52, 0.3) !important;
      transition: all 0.3s !important;
    }
    .apply-btn:hover { background-color: #15803d !important; transform: translateY(-2px); box-shadow: 0 15px 25px -5px rgba(22, 101, 52, 0.4) !important; }

    .reset-container { text-align: center; margin-top: 15px; }
    .reset-link-btn { 
      color: #94a3b8 !important; 
      font-weight: 600 !important; 
      font-size: 0.85rem !important; 
      transition: color 0.2s !important;
    }
    .reset-link-btn:hover { color: #ef4444 !important; }

    .content-area-results { display: flex; flex-direction: column; gap: 32px; }
    
    .results-header-row { 
      display: flex; 
      justify-content: space-between; 
      align-items: baseline; 
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 16px;
    }
    .results-title { margin: 0; font-size: 1.75rem; font-weight: 800; color: #0f172a; }
    .results-count-text { color: #64748b; font-weight: 500; font-size: 1rem; }

    .no-results-box { 
      text-align: center; 
      padding: 80px 0; 
      background: white;
      border-radius: 24px;
      border: 2px dashed #e2e8f0;
    }
    .no-results-icon { font-size: 80px; width: 80px; height: 80px; color: #cbd5e1; margin-bottom: 24px; }
    .no-results-msg { font-size: 1.25rem; color: #64748b; margin-bottom: 32px; }

    @media (max-width: 991px) {
      .listings-layout { grid-template-columns: 1fr; }
      .filter-card { position: static; }
      .hero-title { font-size: 2.5rem; }
    }
  `]
})
export class SpaceListComponent implements OnInit {
  private listingService = inject(ListingService);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  viewStage: ViewStage = 'categories';
  categories: Category[] = [];
  subcategories: SubCategory[] = [];
  listings: Listing[] = [];

  selectedCategory: Category | null = null;
  selectedSubCategory: SubCategory | null = null;

  loading = false;
  totalCount = 0;

  filters = {
    subCategoryId: null as number | null,
    city: '',
    minPrice: null,
    maxPrice: null,
    pageNumber: 1,
    pageSize: 12
  };

  ngOnInit() {
    this.categoryService.getCategories().subscribe(cats => {
      this.categories = cats.filter(c => c.name.toLowerCase() !== 'vehicles');
      
      this.route.queryParams.subscribe(params => {
        const subCatId = params['subCategoryId'];
        if (subCatId) {
          const sid = +subCatId;
          this.filters.subCategoryId = sid;
          
          // Find labels for breadcrumbs
          for (const cat of cats) {
            this.categoryService.getSubCategories(cat.id).subscribe(subs => {
              const sub = subs.find(s => s.id === sid);
              if (sub) {
                this.selectedCategory = cat;
                this.selectedSubCategory = sub;
                this.subcategories = subs;
              }
            });
          }
          
          this.viewStage = 'listings';
          this.loadListings();
        } else {
          this.viewStage = 'categories';
        }
      });
    });
  }

  loadCategories() {
    // Already handled in ngOnInit for SEO/Direct Nav reliability
  }

  selectCategory(cat: Category) {
    this.selectedCategory = cat;
    this.categoryService.getSubCategories(cat.id).subscribe(res => {
      this.subcategories = res;
      this.viewStage = 'subcategories';
    });
  }

  selectSubCategory(sub: SubCategory) {
    this.selectedSubCategory = sub;
    this.filters.subCategoryId = sub.id;
    this.filters.pageNumber = 1;
    this.viewStage = 'listings';
    this.loadListings();
    
    // Update URL without navigation to allow sharing
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { subCategoryId: sub.id },
      queryParamsHandling: 'merge'
    });
  }

  loadListings() {
    this.loading = true;
    this.listingService.getListings(this.filters).subscribe({
      next: (res) => {
        // Filter out incomplete listings (must have title, image, and city)
        this.listings = (res.data || []).filter((item: Listing) => 
          item.title && 
          (item.primaryImageUrl || (item.images && item.images.length > 0)) && 
          item.city
        );
        this.totalCount = res.totalCount;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onFilterChange() {
    this.filters.pageNumber = 1;
    this.loadListings();
  }

  onPageChange(event: PageEvent) {
    this.filters.pageNumber = event.pageIndex + 1;
    this.filters.pageSize = event.pageSize;
    this.loadListings();
  }

  resetToCategories() {
    this.viewStage = 'categories';
    this.selectedCategory = null;
    this.selectedSubCategory = null;
    this.filters.subCategoryId = null;
    this.router.navigate([], { queryParams: { subCategoryId: null } });
  }

  backToSubCategories() {
    this.viewStage = 'subcategories';
    this.selectedSubCategory = null;
    this.filters.subCategoryId = null;
  }

  clearFilters() {
    this.filters = {
      ...this.filters,
      city: '',
      minPrice: null,
      maxPrice: null,
      pageNumber: 1
    };
    this.loadListings();
  }

  getCategoryIcon(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('property')) return 'home_work';
    if (n.includes('sport')) return 'sports_soccer';
    if (n.includes('vehicle')) return 'directions_car';
    return 'category';
  }

  getCategoryDescription(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('property')) return 'Homes, halls, rooms & more';
    if (n.includes('sport')) return 'Turfs, courts, pools & grounds';
    return 'Find exactly what you need';
  }

  getCategoryBg(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('property')) return '/assets/images/property_bg.png';
    if (n.includes('sport')) return '/assets/images/sports_bg.png';
    return '/assets/images/hero_bg.png';
  }

  getSubCategoryBg(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('cricket')) return '/assets/images/cricket_turf.png';
    if (n.includes('football')) return '/assets/images/football_turf.png';
    if (n.includes('swim')) return '/assets/images/swimming_pool.png';
    return '/assets/images/hero_bg.png';
  }

  getSubCategoryEmoji(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('cricket')) return '🏏';
    if (n.includes('football')) return '⚽';
    if (n.includes('swim')) return '🏊';
    if (n.includes('badminton')) return '🏸';
    return '🏆';
  }
}

