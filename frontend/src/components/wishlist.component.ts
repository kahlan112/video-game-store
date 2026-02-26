import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WishlistService } from '../services/wishlist.service';
import { WishlistItem } from '../models/wishlist';
import { GameCardComponent } from './game-card.component';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, GameCardComponent],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex items-center justify-between mb-8">
        <h1 class="text-4xl font-extrabold text-white tracking-tight">
          My <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Wishlist</span>
        </h1>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (n of [1,2,3,4,5,6]; track n) {
            <div class="bg-surface rounded-lg h-96 animate-pulse"></div>
          }
        </div>
      } @else if (wishlistService.items().length === 0) {
        <div class="text-center py-12">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <h3 class="text-xl font-medium text-gray-400 mb-2">Your wishlist is empty</h3>
          <p class="text-gray-600">Add games you love to keep track of them!</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (item of wishlistService.items(); track item.id) {
            <div class="relative">
              <app-game-card [game]="item.game!"></app-game-card>
              <button
                (click)="removeFromWishlist(item.id)"
                class="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-lg transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class WishlistComponent {
  wishlistService = inject(WishlistService);
  loading = signal<boolean>(true);

  constructor() {
    // Load wishlist on init
    this.wishlistService.loadWishlist().subscribe({
      next: () => {
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  get wishlist() {
    return this.wishlistService.items;
  }

  removeFromWishlist(id: number) {
    this.wishlistService.removeFromWishlist(id).subscribe();
  }
}
