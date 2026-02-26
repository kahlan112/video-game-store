import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { WishlistItem } from '../models/wishlist';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:5001/api/wishlist';

  items = signal<WishlistItem[]>([]);

  constructor() {
    this.loadWishlist().subscribe();
  }

  loadWishlist(): Observable<WishlistItem[]> {
    if (!this.authService.isAuthenticated()) {
      return of([]);
    }
    return this.http.get<WishlistItem[]>(this.apiUrl).pipe(
      tap(items => this.items.set(items)),
      catchError(error => {
        console.error('Failed to load wishlist', error);
        if (error.status === 401) {
          this.authService.logout();
        }
        return of([]);
      })
    );
  }

  addToWishlist(gameId: number): Observable<boolean> {
    if (!this.authService.isAuthenticated()) {
      return of(false);
    }
    return this.http.post<WishlistItem>(this.apiUrl, { gameId }).pipe(
      map(() => {
        this.loadWishlist().subscribe(); // Reload wishlist
        return true;
      }),
      catchError(error => {
        console.error('Failed to add to wishlist', error);
        if (error.status === 401) {
          this.authService.logout();
        }
        return of(false);
      })
    );
  }

  removeFromWishlist(id: number): Observable<boolean> {
    if (!this.authService.isAuthenticated()) {
      return of(false);
    }
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      map(() => {
        this.loadWishlist().subscribe(); // Reload wishlist
        return true;
      }),
      catchError(error => {
        console.error('Failed to remove from wishlist', error);
        if (error.status === 401) {
          this.authService.logout();
        }
        return of(false);
      })
    );
  }
}
