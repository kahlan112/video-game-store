import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { GameService } from '../services/game.service';
import { CartService } from '../services/cart.service';
import { WishlistService } from '../services/wishlist.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { Game } from '../models/game';

@Component({
  selector: 'app-game-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      @if (loading()) {
        <div class="animate-pulse">
          <div class="h-96 bg-surface rounded-lg mb-8"></div>
          <div class="h-8 bg-surface rounded mb-4"></div>
          <div class="h-4 bg-surface rounded mb-2"></div>
          <div class="h-4 bg-surface rounded mb-2"></div>
        </div>
      } @else if (game()) {
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Game Image -->
          <div class="aspect-square rounded-lg overflow-hidden bg-surface">
            <img [src]="game()!.imageUrl" [alt]="game()!.name" class="w-full h-full object-cover">
          </div>

          <!-- Game Info -->
          <div class="space-y-6">
            <div>
              <h1 class="text-4xl font-extrabold text-white">{{ game()!.name }}</h1>
              <div class="flex items-center mt-2 space-x-4">
                <span class="text-2xl font-bold text-primary">\${{ game()!.price }}</span>
                <div class="flex items-center">
                  <span class="text-yellow-400 mr-1">★</span>
                  <span class="text-white">{{ game()!.rating }}/5</span>
                </div>
                <span class="text-gray-400">{{ game()!.genre }}</span>
              </div>
            </div>

            <p class="text-gray-300 text-lg leading-relaxed">{{ game()!.description }}</p>

            <div class="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span class="text-gray-400">Release Date:</span>
                <span class="text-white ml-2">{{ game()!.releaseDate | date:'mediumDate' }}</span>
              </div>
              <div>
                <span class="text-gray-400">Availability:</span>
                <span class="text-white ml-2" [class.text-green-400]="game()!.isAvailable" [class.text-red-400]="!game()!.isAvailable">
                  {{ game()!.isAvailable ? 'Available' : 'Out of Stock' }}
                </span>
              </div>
            </div>

            @if (isAuthenticated()) {
              <div class="flex space-x-4">
                <button
                  (click)="addToCart()"
                  class="flex-1 bg-primary hover:bg-violet-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 transform active:scale-95 flex items-center justify-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.1 5H19M7 13v8a2 2 0 002 2h10a2 2 0 002-2v-3" />
                  </svg>
                  <span>Add to Cart</span>
                </button>

                <button
                  (click)="toggleWishlist()"
                  class="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 transform active:scale-95 flex items-center justify-center"
                  [class.bg-red-600]="isInWishlist()">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>
              </div>
            } @else {
              <div class="text-center py-4">
                <p class="text-gray-400 mb-4">Please log in to add this game to your cart or wishlist.</p>
                <button
                  (click)="router.navigate(['/login'])"
                  class="bg-primary hover:bg-violet-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                  Log In
                </button>
              </div>
            }

            <button
              (click)="goBack()"
              class="text-gray-400 hover:text-white transition-colors flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
              <span>Back to Games</span>
            </button>
          </div>
        </div>
      } @else {
        <div class="text-center py-12">
          <h2 class="text-2xl font-bold text-white mb-4">Game Not Found</h2>
          <p class="text-gray-400 mb-6">The game you're looking for doesn't exist.</p>
          <button
            (click)="goBack()"
            class="bg-primary hover:bg-violet-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
            Back to Games
          </button>
        </div>
      }
    </div>
  `
})
export class GameDetailsComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  gameService = inject(GameService);
  cartService = inject(CartService);
  wishlistService = inject(WishlistService);
  authService = inject(AuthService);
  toastService = inject(ToastService);

  game = signal<Game | null>(null);
  loading = signal<boolean>(true);

  isInWishlist = computed(() => {
    const game = this.game();
    return game ? this.wishlistService.items().some(item => item.game?.id === game.id) : false;
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id && !isNaN(id)) {
      this.gameService.getGameById(id).subscribe({
        next: (game) => {
          this.game.set(game || null);
          this.loading.set(false);
        },
        error: () => {
          this.game.set(null);
          this.loading.set(false);
        }
      });
    } else {
      this.game.set(null);
      this.loading.set(false);
    }
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  addToCart() {
    if (this.game()) {
      this.cartService.addToCart(this.game()!.id).subscribe({
        next: (success) => {
          if (success) {
            this.toastService.show('Game added to cart successfully!', 'success');
          } else {
            this.toastService.show('Failed to add to cart. Please try again.', 'error');
          }
        },
        error: (error) => {
          console.error('Error adding to cart:', error);
          this.toastService.show('Error adding to cart. Please try again.', 'error');
        }
      });
    }
  }

  toggleWishlist() {
    if (this.game()) {
      if (this.isInWishlist()) {
        const wishlistItem = this.wishlistService.items().find(item => item.game?.id === this.game()!.id);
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
        this.wishlistService.addToWishlist(this.game()!.id).subscribe({
          next: (success) => {
            if (success) {
              this.toastService.show('Game added to wishlist successfully!', 'success');
            } else {
              this.toastService.show('Failed to add to wishlist. Please try again.', 'error');
            }
          },
          error: (error) => {
            console.error('Error adding to wishlist:', error);
            this.toastService.show('Error adding to wishlist. Please try again.', 'error');
          }
        });
      }
    }
  }

  goBack() {
    this.router.navigate(['/']);
  }
}
