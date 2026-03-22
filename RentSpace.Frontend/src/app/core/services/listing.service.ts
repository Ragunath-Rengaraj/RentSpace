import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Listing, SpaceStatus } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ListingService {
  private readonly apiUrl = `${environment.apiUrl}/listings`;

  constructor(private http: HttpClient) {}

  /**
   * Fetches all properties based on optional search filters.
   */
  getListings(filters: Record<string, any> = {}): Observable<any> {
    let params = new HttpParams();
    
    // Build query parameters dynamically from filters
    Object.keys(filters).forEach(key => {
      const value = filters[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });

    return this.http.get<any>(this.apiUrl, { params });
  }

  getListingById(id: number): Observable<Listing> {
    return this.http.get<Listing>(`${this.apiUrl}/${id}`);
  }

  getMyListings(): Observable<Listing[]> {
    return this.http.get<Listing[]>(`${this.apiUrl}/my-listings`);
  }

  /**
   * Creates a new rental listing.
   */
  createListing(listingDetails: any): Observable<Listing> {
    return this.http.post<Listing>(this.apiUrl, listingDetails);
  }

  updateListing(id: number, listingDetails: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, listingDetails);
  }

  deleteListing(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  /**
   * Handles image uploads for a specific listing.
   */
  uploadImage(listingId: number, imageFile: File, isPrimary: boolean = false): Observable<any> {
    const uploadData = new FormData();
    uploadData.append('file', imageFile);
    uploadData.append('isPrimary', isPrimary.toString());
    
    // TODO: Add automatic retry logic for failed uploads due to network issues
    return this.http.post(`${this.apiUrl}/${listingId}/images`, uploadData);
  }

  deleteImage(listingId: number, imageId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${listingId}/images/${imageId}`);
  }
}
