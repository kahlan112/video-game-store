
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '../services/cart.service';
import { AuthService } from '../services/auth.service';
import { OrderService } from '../services/order.service';
import { Order } from '../models/order';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, NgOptimizedImage],
  template: `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 class="text-3xl font-extrabold text-white mb-8">Shopping Cart</h1>

      @if (cartService.count() === 0) {
        <div class="text-center py-16 bg-surface rounded-xl border border-gray-700">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <h2 class="text-xl font-bold text-gray-300 mb-2">Your cart is empty</h2>
          <p class="text-gray-500 mb-6">Looks like you haven't added any games yet.</p>
          <a routerLink="/" class="inline-block bg-primary hover:bg-violet-600 text-white font-bold py-2 px-6 rounded-full transition-colors">Start Shopping</a>
        </div>
      } @else {
        <div class="bg-surface rounded-xl shadow-xl border border-gray-700 overflow-hidden">
          <ul class="divide-y divide-gray-700">
            @for (item of cartService.items(); track item.id) {
              <li class="p-6 flex items-center">
                <div class="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-gray-600">
                  <img [ngSrc]="item.game.imageUrl" [alt]="item.game.name" width="80" height="80" class="h-full w-full object-cover object-center">
                </div>
                <div class="ml-4 flex-1 flex flex-col">
                  <div>
                    <div class="flex justify-between text-base font-medium text-white">
                      <h3>{{ item.game.name }}</h3>
                      <p class="ml-4">\${{ item.game.price * item.quantity }}</p>
                    </div>
                  </div>
                  <div class="flex-1 flex items-end justify-between text-sm">
                    <div class="flex items-center">
                      <button (click)="updateQuantity(item.id, item.quantity - 1)" [disabled]="item.quantity <= 1" class="px-2 py-1 bg-gray-700 text-white rounded">-</button>
                      <span class="mx-2">{{ item.quantity }}</span>
                      <button (click)="updateQuantity(item.id, item.quantity + 1)" class="px-2 py-1 bg-gray-700 text-white rounded">+</button>
                    </div>
                    <button (click)="removeItem(item.id)" class="font-medium text-secondary hover:text-pink-400 transition-colors">Remove</button>
                  </div>
                </div>
              </li>
            }
          </ul>

          <div class="border-t border-gray-700 p-6 bg-dark/50">
            <div class="flex justify-between text-base font-medium text-white mb-4">
              <p>Subtotal</p>
              <p>\${{ cartService.total() | number:'1.2-2' }}</p>
            </div>
            <p class="mt-0.5 text-sm text-gray-400 mb-6">Taxes calculated at checkout.</p>
            <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <button (click)="clearCart()" class="text-red-400 hover:text-red-300 font-medium transition-colors order-2 sm:order-1">
                  Clear Cart
                </button>
                <button (click)="checkout()" class="w-full sm:w-auto flex justify-center items-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-primary hover:bg-violet-600 transition-colors order-1 sm:order-2">
                  Checkout
                </button>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
/**
 * Component for managing the shopping cart, including displaying items, updating quantities,
 * removing items, and processing checkout.
 */
export class CartComponent implements OnInit {
  cartService = inject(CartService);
  authService = inject(AuthService);
  orderService = inject(OrderService);
  router = inject(Router);

  ngOnInit() {
    this.cartService.loadCart().subscribe();
  }

  updateQuantity(cartItemId: number, quantity: number) {
    if (quantity < 1) return;
    this.cartService.updateQuantity(cartItemId, quantity).subscribe();
  }

  removeItem(cartItemId: number) {
    this.cartService.removeFromCart(cartItemId).subscribe();
  }

  clearCart() {
    if (confirm('Are you sure you want to clear your cart?')) {
      this.cartService.clearCart().subscribe();
    }
  }

  checkout() {
    if (!this.authService.isAuthenticated()) {
      if (confirm('You must be logged in to checkout. Log in now?')) {
        this.router.navigate(['/login']);
      }
      return;
    }
    // Proceed with checkout
    this.orderService.checkout().subscribe({
      next: (order: Order) => {
        alert(`Order placed successfully! Order ID: ${order.id}`);
        this.cartService.loadCart().subscribe(); // Refresh cart to show it's empty
      },
      error: (error) => {
        alert('Checkout failed. Please try again.');
        console.error('Checkout error:', error);
      }
    });
  }
}
