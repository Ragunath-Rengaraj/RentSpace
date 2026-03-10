import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCardModule } from '@angular/material/card';
import { SpaceService } from '../../../core/services/space.service';
import { Space, SpaceCategory } from '../../../core/models';
import { SpaceCardComponent } from '../../../shared/components/space-card.component';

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
  template: `
    <div class="space-list-page container">
      <div class="filters-sidebar animate-fade-in">
        <mat-card class="premium-card filter-card">
          <mat-card-content>
            <div class="filter-header">
              <mat-icon>tune</mat-icon>
              <h3>Filter Spaces</h3>
            </div>
            
            <mat-form-field appearance="outline" class="filter-field">
              <mat-label>City</mat-label>
              <input matInput [(ngModel)]="filters.city" (ngModelChange)="onFilterChange()" placeholder="Any City">
              <mat-icon matSuffix>location_on</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="filter-field">
              <mat-label>Category</mat-label>
              <mat-select [(ngModel)]="filters.category" (selectionChange)="onFilterChange()">
                <mat-option value="">All Categories</mat-option>
                <mat-option *ngFor="let cat of categories" [value]="cat">{{ cat }}</mat-option>
              </mat-select>
              <mat-icon matSuffix>category</mat-icon>
            </mat-form-field>

            <div class="price-range">
               <mat-form-field appearance="outline" class="filter-field">
                  <mat-label>Min Rent</mat-label>
                  <input matInput type="number" [(ngModel)]="filters.minRent" (ngModelChange)="onFilterChange()" placeholder="₹ 0">
                  <mat-icon matSuffix>payments</mat-icon>
               </mat-form-field>
               <mat-form-field appearance="outline" class="filter-field">
                  <mat-label>Max Rent</mat-label>
                  <input matInput type="number" [(ngModel)]="filters.maxRent" (ngModelChange)="onFilterChange()" placeholder="No Max">
                  <mat-icon matSuffix>payments</mat-icon>
               </mat-form-field>
            </div>

            <div class="filter-actions">
              <button mat-button color="warn" (click)="clearFilters()" class="clear-btn">
                <mat-icon>restart_alt</mat-icon>
                Clear All
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="content-area">
        <div class="search-header">
           <mat-form-field appearance="outline" class="search-field">
             <mat-label>Search by title or description</mat-label>
             <input matInput [(ngModel)]="filters.searchTerm" (ngModelChange)="onFilterChange()">
             <mat-icon matSuffix>search</mat-icon>
           </mat-form-field>
        </div>

        <mat-progress-bar mode="indeterminate" *ngIf="loading"></mat-progress-bar>

        <div class="grid-container grid-2 grid-3" *ngIf="!loading && spaces.length > 0">
           <app-space-card *ngFor="let space of spaces" [space]="space"></app-space-card>
        </div>

        <div class="no-results" *ngIf="!loading && spaces.length === 0">
           <mat-icon>sentiment_dissatisfied</mat-icon>
           <p>No spaces found matching your criteria.</p>
           <button mat-button (click)="clearFilters()">Reset Filters</button>
        </div>

        <mat-paginator [length]="totalCount"
                       [pageSize]="filters.pageSize"
                       [pageSizeOptions]="[6, 12, 24]"
                       (page)="onPageChange($event)"
                       aria-label="Select page">
        </mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    .space-list-page {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 30px;
      padding-top: 40px;
      padding-bottom: 80px;
    }
    .filter-card {
      padding: 15px;
      position: sticky;
      top: 100px;
      background: white;
      border: 1px solid rgba(0,0,0,0.05);
 
      ::ng-deep {
        .mat-mdc-text-field-wrapper {
          background-color: #fcfcfc !important;
        }
        .mat-mdc-form-field-flex {
          padding-top: 4px !important;
        }
      }
    }
    .filter-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 25px;
      mat-icon { color: var(--primary-color); }
      h3 { margin: 0; font-weight: 700; color: #2d3436; }
    }
    .filter-field {
      width: 100%;
      margin-bottom: 5px;
    }
    .price-range {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 5px;
    }
    .filter-actions {
      margin-top: 15px;
      text-align: center;
    }
    .clear-btn {
      width: 100%;
      height: 48px;
      font-weight: 600;
      border-radius: 8px;
    }
    .search-header {
      margin-bottom: 20px;
      .search-field { width: 100%; }
    }
    .content-area {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .no-results {
      text-align: center;
      padding: 80px 0;
      color: #6c757d;
      mat-icon { font-size: 60px; width: 60px; height: 60px; margin-bottom: 20px; }
    }
    .w-100 { width: 100%; }
    @media (max-width: 991px) {
      .space-list-page { grid-template-columns: 1fr; }
      .filter-card { position: static; }
    }
  `]
})
export class SpaceListComponent implements OnInit {
  spaces: Space[] = [];
  categories = Object.values(SpaceCategory);
  loading = true;
  totalCount = 0;

  filters = {
    city: '',
    category: '',
    minRent: null,
    maxRent: null,
    searchTerm: '',
    pageNumber: 1,
    pageSize: 12
  };

  constructor(private spaceService: SpaceService, private route: ActivatedRoute) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.filters.city = params['city'] || '';
      this.filters.category = params['category'] || '';
      this.loadSpaces();
    });
  }

  loadSpaces() {
    this.loading = true;
    this.spaceService.getSpaces(this.filters).subscribe({
      next: (response: any) => {
        // The backend returns { data: [...], totalCount: X, ... }
        this.spaces = response.data || [];
        this.totalCount = response.totalCount || 0;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onFilterChange() {
    this.filters.pageNumber = 1;
    this.loadSpaces();
  }

  onPageChange(event: PageEvent) {
    this.filters.pageNumber = event.pageIndex + 1;
    this.filters.pageSize = event.pageSize;
    this.loadSpaces();
  }

  clearFilters() {
    this.filters = {
      city: '',
      category: '',
      minRent: null,
      maxRent: null,
      searchTerm: '',
      pageNumber: 1,
      pageSize: 12
    };
    this.loadSpaces();
  }
}
