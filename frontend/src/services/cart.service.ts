
import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Game } from '../models/game';
import { AuthService } from './auth.service';

interface CartItem {
  id: number;
  userId: number;
  gameId: number;
  quantity: number;
  addedAt: string;
  game: Game;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:5001/api/cart';

  items = signal<CartItem[]>([]);

  count = computed(() => this.items().reduce((acc, item) => acc + item.quantity, 0));
  total = computed(() => this.items().reduce((acc, item) => acc + (item.game.price * item.quantity), 0));

  constructor() {
    this.loadCart();
  }

  loadCart(): Observable<CartItem[]> {
    if (!this.authService.isAuthenticated()) {
      return of([]);
    }
    return this.http.get<CartItem[]>(this.apiUrl).pipe(
      tap(items => this.items.set(items)),
      catchError(error => {
        console.error('Failed to load cart', error);
        if (error.status === 401) {
          this.authService.logout();
        }
        return of([]);
      })
    );
  }

  addToCart(gameId: number, quantity: number = 1): Observable<boolean> {
    if (!this.authService.isAuthenticated()) {
      return of(false);
    }
    return this.http.post(this.apiUrl, { gameId, quantity }).pipe(
      map(() => {
        this.loadCart().subscribe(); // Reload cart
        return true;
      }),
      catchError(error => {
        console.error('Failed to add to cart', error);
        if (error.status === 401) {
          this.authService.logout();
        }
        return of(false);
      })
    );
  }

  updateQuantity(cartItemId: number, quantity: number): Observable<boolean> {
    if (!this.authService.isAuthenticated()) {
      return of(false);
    }
    return this.http.put(`${this.apiUrl}/${cartItemId}`, { quantity }).pipe(
      map(() => {
        this.loadCart().subscribe(); // Reload cart
        return true;
      }),
      catchError(error => {
        console.error('Failed to update cart', error);
        if (error.status === 401) {
          this.authService.logout();
        }
        return of(false);
      })
    );
  }

  removeFromCart(cartItemId: number): Observable<boolean> {
    if (!this.authService.isAuthenticated()) {
      return of(false);
    }
    return this.http.delete(`${this.apiUrl}/${cartItemId}`).pipe(
      map(() => {
        this.loadCart().subscribe(); // Reload cart
        return true;
      }),
      catchError(error => {
        console.error('Failed to remove from cart', error);
        if (error.status === 401) {
          this.authService.logout();
        }
        return of(false);
      })
    );
  }

  clearCart(): Observable<boolean> {
    // Note: This would require a custom endpoint or removing items one by one
    // For simplicity, we'll remove all items
    const currentItems = this.items();
    const removeObservables = currentItems.map(item => this.removeFromCart(item.id));
    return new Observable(subscriber => {
      let completed = 0;
      removeObservables.forEach(obs => {
        obs.subscribe(success => {
          completed++;
          if (completed === removeObservables.length) {
            subscriber.next(true);
            subscriber.complete();
          }
        });
      });
    });
  }
}
