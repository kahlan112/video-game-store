import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'http://localhost:5001/api/auth';

  currentUser = signal<User | null>(null);
  private token: string | null = null;

  constructor() {
    // Load token and user from localStorage on init for session persistence
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('current_user');
    if (token && userData) {
      this.token = token;
      this.currentUser.set(JSON.parse(userData));
    }
  }

  login(email: string, password: string): Observable<{ success: boolean; message?: string }> {
    return this.http.post<{ token: string; user: User }>(`${this.apiUrl}/login`, { email, password }).pipe(
      map(response => {
        this.setAuthData(response.token, response.user);
        return { success: true };
      }),
      catchError(error => {
        console.error('Login failed', error);
        const message = error.error?.title || error.error || 'Login failed';
        return of({ success: false, message });
      })
    );
  }

  register(name: string, email: string, password: string, confirmPassword: string): Observable<{ success: boolean; message?: string }> {
    return this.http.post<User>(`${this.apiUrl}/register`, { name, email, password, confirmPassword }).pipe(
      map(user => {
        return { success: true };
      }),
      catchError(error => {
        console.error('Registration failed', error);
        const message = error.error?.title || error.error || 'Registration failed';
        return of({ success: false, message });
      })
    );
  }

  private setAuthData(token: string, user: User) {
    this.token = token;
    this.currentUser.set(user);
    localStorage.setItem('auth_token', token);
    localStorage.setItem('current_user', JSON.stringify(user));
  }

  logout(navigateToLogin: boolean = true) {
    this.token = null;
    this.currentUser.set(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
    if (navigateToLogin) {
      this.router.navigate(['/login']);
    }
  }

  getUserData() {
    const userData = localStorage.getItem('current_user');
    return userData ? JSON.parse(userData) : null;
  }

  getToken(): string | null {
    return this.token;
  }

  updatePassword(currentPassword: string, newPassword: string): Observable<{ success: boolean; message?: string }> {
    return this.http.post(`${this.apiUrl}/update-password`, { currentPassword, newPassword }).pipe(
      map(() => ({ success: true })),
      catchError(error => {
        console.error('Password update failed', error);
        const message = error.error?.title || error.error || 'Password update failed';
        return of({ success: false, message });
      })
    );
  }

  updateProfile(name: string, email?: string): Observable<{ success: boolean; message?: string }> {
    const body: any = { name };
    if (email) {
      body.email = email;
    }
    return this.http.put<User>(`${this.apiUrl}/profile`, body).pipe(
      map(user => {
        this.currentUser.set(user);
        localStorage.setItem('current_user', JSON.stringify(user));
        return { success: true };
      }),
      catchError(error => {
        console.error('Profile update failed', error);
        const message = error.error?.title || error.error || 'Profile update failed';
        return of({ success: false, message });
      })
    );
  }

  uploadAvatar(file: File): Observable<{ success: boolean; message?: string; imageUrl?: string }> {
    const formData = new FormData();
    formData.append('avatar', file);

    return this.http.post<{ imageUrl: string }>(`${this.apiUrl}/avatar`, formData).pipe(
      map(response => {
        const currentUser = this.currentUser();
        if (currentUser) {
          const updatedUser = { ...currentUser, avatarUrl: response.imageUrl };
          this.currentUser.set(updatedUser as User);
          localStorage.setItem('current_user', JSON.stringify(updatedUser));
        }
        return { success: true, imageUrl: response.imageUrl };
      }),
      catchError(error => {
        console.error('Avatar upload failed', error);
        const message = error.error?.title || error.error || 'Avatar upload failed';
        return of({ success: false, message });
      })
    );
  }

  deleteAccount(): Observable<{ success: boolean; message?: string }> {
    return this.http.delete(`${this.apiUrl}/profile`).pipe(
      map(() => {
        this.logout();
        return { success: true };
      }),
      catchError(error => {
        console.error('Account deletion failed', error);
        const message = error.error?.title || error.error || 'Account deletion failed';
        return of({ success: false, message });
      })
    );
  }

  isAuthenticated(): boolean {
    return this.token !== null && this.currentUser() !== null;
  }
}
