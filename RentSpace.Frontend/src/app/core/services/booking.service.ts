import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Booking, BookingStatus } from '../models/index';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/bookings`;

  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/my-bookings`);
  }

  getVendorBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/vendor-bookings`);
  }

  createBooking(bookingData: any): Observable<Booking> {
    return this.http.post<Booking>(this.apiUrl, bookingData);
  }

  updateBookingStatus(id: number, status: BookingStatus): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, { status });
  }

  deleteBooking(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getBookedSlots(listingId: number, date: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/listing/${listingId}/booked-slots?date=${date}`);
  }
}
