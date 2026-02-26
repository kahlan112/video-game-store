
import { Component, input, inject, computed } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Router } from '@angular/router';
import { Game } from '../models/game';
import { CartService } from '../services/cart.service';
import { WishlistService } from '../services/wishlist.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-game-card',
  standalone: true,
  imports: [CommonModule, NgOptimizedImage],
  template: `
    <div class="glass rounded-lg overflow-hidden shadow-lg transition-transform duration-300 hover:-translate-y-2 hover:shadow-2xl border border-gray-700 flex flex-col h-full">
      <div class="relative h-48 w-full overflow-hidden">
        <img [ngSrc]="game().imageUrl" [alt]="game().name" fill priority class="object-cover transition-transform duration-500 hover:scale-110">
        <div class="absolute top-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded text-yellow-400 text-sm font-bold flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          {{ game().rating }}
        </div>
      </div>
      
      <div class="p-4 flex flex-col flex-grow">
        <h3 class="text-xl font-bold text-white mb-2 truncate">{{ game().name }}</h3>
        <p class="text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">{{ game().description }}</p>
        
        <div class="flex items-center justify-between mt-auto pt-4 border-t border-gray-700">
          <span class="text-2xl font-bold text-primary">\${{ game().price }}</span>
          @if (authService.isAuthenticated()) {
            <div class="flex space-x-2">
              <button
                (click)="toggleWishlist()"
                class="bg-gray-600 hover:bg-red-600 text-white font-bold py-2 px-3 rounded-full transition-all duration-200 transform active:scale-95 flex items-center"
                [class.bg-red-600]="isInWishlist()">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" [attr.fill]="isInWishlist() ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
              <button
                (click)="addToCart()"
                class="bg-white text-dark hover:bg-primary hover:text-white font-bold py-2 px-4 rounded-full transition-all duration-200 transform active:scale-95 flex items-center">
                <span>Add</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          } @else {
            <div class="text-center py-2">
              <p class="text-gray-400 text-sm mb-2">Please log in to add this game to your cart or wishlist.</p>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class GameCardComponent {
  game = input.required<Game>();
  cartService = inject(CartService);
  wishlistService = inject(WishlistService);
  authService = inject(AuthService);
  router = inject(Router);
  toastService = inject(ToastService);

  isInWishlist = computed(() => 
    this.wishlistService.items().some(item => item.game?.id === this.game().id)
  );

  addToCart() {
    this.cartService.addToCart(this.game().id).subscribe({
      next: (success) => {
        if (success) {
          this.toastService.show('Game added to cart successfully!', 'success');
        } else {
          this.toastService.show('Failed to add to cart. Please try again.', 'error');
        }
      },
      error: (err) => {
        console.error('Error adding to cart', err);
        this.toastService.show('Error adding to cart. Please try again.', 'error');
      }
    });
  }

  toggleWishlist() {
    if (this.isInWishlist()) {
      const wishlistItem = this.wishlistService.items().find(item => item.game?.id === this.game().id);
      if (wishlistItem) {
        this.wishlistService.removeFromWishlist(wishlistItem.id).subscribe({
          next: (success) => {
            if (success) {
              this.toastService.show('Game removed from wishlist', 'info');
            } else {
              this.toastService.show('Failed to remove from wishlist', 'error');
            }
          }
        });
      }
    } else {
      this.wishlistService.addToWishlist(this.game().id).subscribe({
        next: (success) => {
          if (success) {
            this.toastService.show('Game added to wishlist successfully!', 'success');
          } else {
            this.toastService.show('Failed to add to wishlist. Please try again.', 'error');
          }
        },
        error: (err) => {
          console.error('Error adding to wishlist', err);
          this.toastService.show('Error adding to wishlist. Please try again.', 'error');
        }
      });
    }
  }
}
