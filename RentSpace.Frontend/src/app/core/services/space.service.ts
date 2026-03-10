import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Space, SpaceCategory, SpaceStatus } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SpaceService {
  private apiUrl = `${environment.apiUrl}/spaces`;

  constructor(private http: HttpClient) {}

  getSpaces(filters: any = {}): Observable<Space[]> {
    let params = new HttpParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        params = params.set(key, filters[key]);
      }
    });
    return this.http.get<Space[]>(this.apiUrl, { params });
  }

  getSpaceById(id: number): Observable<Space> {
    return this.http.get<Space>(`${this.apiUrl}/${id}`);
  }

  getMySpaces(): Observable<Space[]> {
    return this.http.get<Space[]>(`${this.apiUrl}/my-spaces`);
  }

  createSpace(spaceData: any): Observable<Space> {
    return this.http.post<Space>(this.apiUrl, spaceData);
  }

  updateSpace(id: number, spaceData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, spaceData);
  }

  deleteSpace(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  uploadImage(spaceId: number, file: File, isPrimary: boolean = false): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('isPrimary', isPrimary.toString());
    return this.http.post(`${this.apiUrl}/${spaceId}/images`, formData);
  }

  deleteImage(spaceId: number, imageId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${spaceId}/images/${imageId}`);
  }
}
