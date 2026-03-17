import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Listing, SpaceStatus } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ListingService {
  private apiUrl = `${environment.apiUrl}/listings`;

  constructor(private http: HttpClient) {}

  getListings(filters: any = {}): Observable<any> {
    let params = new HttpParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        params = params.set(key, filters[key]);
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

  createListing(listingData: any): Observable<Listing> {
    return this.http.post<Listing>(this.apiUrl, listingData);
  }

  updateListing(id: number, listingData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, listingData);
  }

  deleteListing(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  uploadImage(listingId: number, file: File, isPrimary: boolean = false): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('isPrimary', isPrimary.toString());
    return this.http.post(`${this.apiUrl}/${listingId}/images`, formData);
  }

  deleteImage(listingId: number, imageId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${listingId}/images/${imageId}`);
  }
}
