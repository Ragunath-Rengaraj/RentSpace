import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Review } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) {}

  getListingReviews(listingId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/listing/${listingId}`);
  }

  createReview(reviewData: any): Observable<Review> {
    return this.http.post<Review>(this.apiUrl, reviewData);
  }
}
