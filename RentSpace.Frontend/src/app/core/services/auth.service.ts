import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, User, UserRole } from '../models';

const STORAGE_KEY = 'currentUser';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentUserSubject: BehaviorSubject<AuthResponse | null>;
    public currentUser$: Observable<AuthResponse | null>;

    constructor(private http: HttpClient) {
        // Hydrate authentication state from localStorage on startup
        const savedUser = localStorage.getItem(STORAGE_KEY);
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

    /**
     * Registers a new user and signs them in automatically.
     */
    register(registrationDetails: any): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, registrationDetails).pipe(
            map(user => {
                this.updateLocalUser(user);
                return user;
            })
        );
    }

    /**
     * Authenticates a user with email and password.
     */
    login(credentials: any): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
            map(user => {
                this.updateLocalUser(user);
                return user;
            })
        );
    }

    logout(): void {
        localStorage.removeItem(STORAGE_KEY);
        this.currentUserSubject.next(null);
    }

    private updateLocalUser(user: AuthResponse): void {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        this.currentUserSubject.next(user);
    }

    getProfile(): Observable<User> {
        return this.http.get<User>(`${environment.apiUrl}/users/profile`);
    }

    /**
     * Updates the current user's profile information.
     */
    updateProfile(profileDetails: any): Observable<any> {
        return this.http.put(`${environment.apiUrl}/users/profile`, profileDetails);
    }

    changePassword(passwordData: any): Observable<any> {
        return this.http.put(`${environment.apiUrl}/users/change-password`, passwordData);
    }
}
