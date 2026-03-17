import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { Review } from '../../../../core/models';

@Component({
    selector: 'app-review-list',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatDividerModule],
    template: `
    <div class="reviews-container">
      <div class="no-reviews" *ngIf="reviews.length === 0">
        <p>No reviews yet for this item.</p>
      </div>

      <div class="review-item animate-fade-in" *ngFor="let review of reviews">
        <div class="review-header">
           <div class="user-avatar">
              <mat-icon>account_circle</mat-icon>
           </div>
           <div class="user-meta">
              <p class="user-name">{{ review.customerName }}</p>
              <p class="review-date">{{ review.createdAt | date:'mediumDate' }}</p>
           </div>
           <div class="rating">
              <mat-icon *ngFor="let i of [1,2,3,4,5]" 
                        [class.filled]="i <= review.rating">
                star
              </mat-icon>
           </div>
        </div>
        <p class="review-comment">{{ review.comment }}</p>
        <mat-divider></mat-divider>
      </div>
    </div>
  `,
    styles: [`
    .reviews-container { display: flex; flex-direction: column; gap: 20px; }
    .review-item { padding: 10px 0; }
    .review-header { display: flex; align-items: center; gap: 15px; margin-bottom: 10px; }
    .user-avatar mat-icon { font-size: 40px; width: 40px; height: 40px; color: #ddd; }
    .user-meta { flex: 1; .user-name { font-weight: 700; margin: 0; } .review-date { font-size: 0.8rem; color: #6c757d; margin: 0; } }
    .rating { display: flex; gap: 2px; mat-icon { font-size: 18px; width: 18px; height: 18px; color: #eee; } .filled { color: #ffc107; } }
    .review-comment { line-height: 1.6; color: #495057; margin-bottom: 15px; }
    .no-reviews { text-align: center; color: #6c757d; padding: 20px; }
  `]
})
export class ReviewListComponent {
    @Input() reviews: Review[] = [];
    @Input() listingId!: number;
}
