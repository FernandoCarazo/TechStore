import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthResponse, User } from '../models';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = 'http://localhost:5259/api/Auth';
  private userSignal = signal<User | null>(null);

  currentUser = computed(() => this.userSignal());
  isLoggedIn = computed(() => !!this.userSignal());
  isAdmin = computed(() => this.userSignal()?.isAdmin ?? false);

  constructor(private http: HttpClient, private router: Router) {
    const savedUser = localStorage.getItem('techstore_user');
    if (savedUser) {
      this.userSignal.set(JSON.parse(savedUser));
    }
  }

  register(data: any) {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  login(data: any) {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data).pipe(
      tap(res => {
        localStorage.setItem('techstore_token', res.token);
        localStorage.setItem('techstore_user', JSON.stringify(res.user));
        this.userSignal.set(res.user);
      })
    );
  }

  logout() {
    localStorage.removeItem('techstore_token');
    localStorage.removeItem('techstore_user');
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }

  updateProfile(data: { fullName: string; email: string; password?: string; creditCardInfo?: string; profileImageUrl?: string; shippingAddress?: string }) {
    return this.http.put<{ user: User }>('http://localhost:5259/api/Users/profile', data).pipe(
      tap(res => {
        localStorage.setItem('techstore_user', JSON.stringify(res.user));
        this.userSignal.set(res.user);
      })
    );
  }

  getToken() {
    return localStorage.getItem('techstore_token');
  }
}
