import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, User, UserRole } from '../models';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentUserSubject: BehaviorSubject<AuthResponse | null>;
    public currentUser$: Observable<AuthResponse | null>;

    constructor(private http: HttpClient) {
        const savedUser = localStorage.getItem('currentUser');
        this.currentUserSubject = new BehaviorSubject<AuthResponse | null>(
            savedUser ? JSON.parse(savedUser) : null
        );
        this.currentUser$ = this.currentUserSubject.asObservable();
    }

    public get currentUserValue(): AuthResponse | null {
        return this.currentUserSubject.value;
    }

    public get isLoggedIn(): boolean {
        return !!this.currentUserValue;
    }

    public get userRole(): UserRole | null {
        return this.currentUserValue?.role || null;
    }

    public get isVendor(): boolean {
        return this.userRole === UserRole.Vendor;
    }

    public get isCustomer(): boolean {
        return this.userRole === UserRole.Customer;
    }

    public get isAdmin(): boolean {
        return this.userRole === UserRole.Admin;
    }

    register(userData: any): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, userData).pipe(
            map(user => {
                this.setUser(user);
                return user;
            })
        );
    }

    login(credentials: any): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
            map(user => {
                this.setUser(user);
                return user;
            })
        );
    }

    logout() {
        localStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
    }

    private setUser(user: AuthResponse) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
    }

    getProfile(): Observable<User> {
        return this.http.get<User>(`${environment.apiUrl}/users/profile`);
    }

    updateProfile(profileData: any): Observable<any> {
        return this.http.put(`${environment.apiUrl}/users/profile`, profileData);
    }

    changePassword(passwordData: any): Observable<any> {
        return this.http.put(`${environment.apiUrl}/users/change-password`, passwordData);
    }
}
