import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { OrderService } from '../services/order.service';
import { Order } from '../models/order';

interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-surface rounded-lg p-6 mb-8 border border-gray-700">
        <h1 class="text-3xl font-bold text-white mb-6">My Profile</h1>

        <div class="flex flex-col items-center mb-8">
          <div class="relative group">
            <div class="w-32 h-32 rounded-full overflow-hidden border-4 border-gray-700 bg-gray-800">
              <img [src]="user().avatarUrl || 'https://ui-avatars.com/api/?name=' + user().name + '&background=random'" 
                   alt="Profile" class="w-full h-full object-cover">
            </div>
            <label class="absolute bottom-0 right-0 bg-primary hover:bg-violet-600 text-white p-2 rounded-full cursor-pointer shadow-lg transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <input type="file" class="hidden" (change)="onAvatarSelected($event)" accept="image/*">
            </label>
          </div>
          <p class="mt-2 text-gray-400 text-sm">Click camera icon to change avatar</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 class="text-xl font-semibold text-white mb-4">Personal Information</h2>
            <form (ngSubmit)="updateProfile()" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Name</label>
                <input type="text" [(ngModel)]="userName" name="name" required
                       class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Email</label>
                <input type="email" [(ngModel)]="userEmail" name="email" required
                       class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              </div>
              <button type="submit"
                      class="bg-primary hover:bg-violet-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                Update Profile
              </button>
            </form>
          </div>

          <div>
            <h2 class="text-xl font-semibold text-white mb-4">Account Settings</h2>
            <div class="space-y-4">
              <div class="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                <div>
                  <h3 class="text-white font-medium">Account Type</h3>
                  <p class="text-gray-400 text-sm">{{ user().role === 'admin' ? 'Administrator' : 'Regular User' }}</p>
                </div>
                <span class="px-2 py-1 text-xs rounded-full {{ user().role === 'admin' ? 'bg-red-600 text-white' : 'bg-blue-600 text-white' }}">
                  {{ user().role }}
                </span>
              </div>

              <!-- Change Password Section -->
              <div class="p-4 bg-gray-800 rounded-lg">
                <h3 class="text-white font-medium mb-4">Change Password</h3>
                <form (ngSubmit)="changePassword()" class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-1">Current Password</label>
                    <div class="relative">
                      <input [type]="showCurrentPassword ? 'text' : 'password'" [(ngModel)]="currentPassword" name="currentPassword" required
                             class="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 pr-10 focus:outline-none focus:border-primary">
                      <button type="button" (click)="showCurrentPassword = !showCurrentPassword" class="absolute right-0 top-1/2 transform -translate-y-1/2 pr-3 flex items-center text-gray-400 hover:text-primary z-20 transition-transform duration-200 active:scale-90" [title]="showCurrentPassword ? 'Hide Password' : 'Show Password'">
                        <i class="fas" [class.fa-eye]="!showCurrentPassword" [class.fa-eye-slash]="showCurrentPassword"></i>
                      </button>
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-1">New Password</label>
                    <div class="relative">
                      <input [type]="showNewPassword ? 'text' : 'password'" [(ngModel)]="newPassword" (ngModelChange)="checkNewPasswordStrength()" name="newPassword" required minlength="6"
                             class="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 pr-10 focus:outline-none focus:border-primary">
                      <button type="button" (click)="showNewPassword = !showNewPassword" class="absolute right-0 top-1/2 transform -translate-y-1/2 pr-3 flex items-center text-gray-400 hover:text-primary z-20 transition-transform duration-200 active:scale-90" [title]="showNewPassword ? 'Hide Password' : 'Show Password'">
                        <i class="fas" [class.fa-eye]="!showNewPassword" [class.fa-eye-slash]="showNewPassword"></i>
                      </button>
                    </div>
                    <!-- Password Strength Meter -->
                    <div class="mt-2 flex gap-1 h-1.5">
                      <div class="flex-1 rounded-full transition-colors duration-300" [ngClass]="newPasswordStrength >= 1 ? (newPasswordStrength === 1 ? 'bg-red-500' : (newPasswordStrength === 2 ? 'bg-yellow-500' : (newPasswordStrength === 3 ? 'bg-blue-400' : 'bg-green-500'))) : 'bg-gray-700'"></div>
                      <div class="flex-1 rounded-full transition-colors duration-300" [ngClass]="newPasswordStrength >= 2 ? (newPasswordStrength === 2 ? 'bg-yellow-500' : (newPasswordStrength === 3 ? 'bg-blue-400' : 'bg-green-500')) : 'bg-gray-700'"></div>
                      <div class="flex-1 rounded-full transition-colors duration-300" [ngClass]="newPasswordStrength >= 3 ? (newPasswordStrength === 3 ? 'bg-blue-400' : 'bg-green-500') : 'bg-gray-700'"></div>
                      <div class="flex-1 rounded-full transition-colors duration-300" [ngClass]="newPasswordStrength >= 4 ? 'bg-green-500' : 'bg-gray-700'"></div>
                    </div>
                    <p class="text-xs mt-1 text-right text-gray-400" *ngIf="newPasswordStrength > 0">
                      {{ newPasswordStrength === 1 ? 'Weak' : (newPasswordStrength === 2 ? 'Fair' : (newPasswordStrength === 3 ? 'Good' : 'Strong')) }}
                    </p>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-1">Confirm New Password</label>
                    <div class="relative">
                      <input [type]="showConfirmNewPassword ? 'text' : 'password'" [(ngModel)]="confirmNewPassword" name="confirmNewPassword" required
                             class="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 pr-10 focus:outline-none focus:border-primary">
                      <button type="button" (click)="showConfirmNewPassword = !showConfirmNewPassword" class="absolute right-0 top-1/2 transform -translate-y-1/2 pr-3 flex items-center text-gray-400 hover:text-primary z-20 transition-transform duration-200 active:scale-90" [title]="showConfirmNewPassword ? 'Hide Password' : 'Show Password'">
                        <i class="fas" [class.fa-eye]="!showConfirmNewPassword" [class.fa-eye-slash]="showConfirmNewPassword"></i>
                      </button>
                    </div>
                  </div>
                  @if (passwordError) {
                    <div class="text-sm text-red-500">{{ passwordError }}</div>
                  }
                  @if (passwordSuccess) {
                    <div class="text-sm text-green-500">{{ passwordSuccess }}</div>
                  }
                  <button type="submit" [disabled]="changingPassword"
                          class="w-full bg-primary hover:bg-violet-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50">
                    {{ changingPassword ? 'Updating...' : 'Update Password' }}
                  </button>
                </form>
              </div>

              <button (click)="logout()"
                      class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                Logout
              </button>

              <div class="pt-4 border-t border-gray-700 mt-4">
                <h3 class="text-red-500 font-medium mb-2 text-sm uppercase tracking-wider">Danger Zone</h3>
                <button (click)="deleteAccount()"
                        class="w-full border border-red-600 text-red-500 hover:bg-red-600 hover:text-white font-bold py-2 px-4 rounded-lg transition-colors">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-surface rounded-lg p-6 border border-gray-700">
        <h2 class="text-2xl font-bold text-white mb-6">Order History</h2>

        @if (loadingOrders()) {
          <div class="text-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          </div>
        } @else if (orders().length === 0) {
          <div class="text-center py-8">
            <p class="text-gray-400">No orders found.</p>
          </div>
        } @else {
          <div class="space-y-4">
            @for (order of orders(); track order.id) {
              <div class="border border-gray-700 rounded-lg p-4">
                <div class="flex justify-between items-start mb-4">
                  <div>
                    <h3 class="text-white font-semibold">Order #{{ order.id }}</h3>
                    <p class="text-gray-400 text-sm">{{ order.orderDate | date:'medium' }}</p>
                  </div>
                  <div class="text-right">
                    <p class="text-white font-bold">\${{ order.totalAmount }}</p>
                    <span class="px-2 py-1 text-xs rounded-full {{ getStatusColor(order.status) }}">
                      {{ order.status }}
                    </span>
                  </div>
                </div>

                <div class="space-y-2">
                  @for (item of order.orderItems; track item.id) {
                    <div class="flex items-center space-x-4 py-2 border-t border-gray-700">
                      <img [src]="item.game.imageUrl" [alt]="item.game.name" class="w-12 h-12 rounded object-cover">
                      <div class="flex-1">
                        <h4 class="text-white font-medium">{{ item.game.name }}</h4>
                        <p class="text-gray-400 text-sm">Quantity: {{ item.quantity }}</p>
                      </div>
                      <p class="text-white font-semibold">\${{ item.price }}</p>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);
  orderService = inject(OrderService);

  user = signal<UserProfile>({ id: 0, name: '', email: '', role: '' });
  orders = signal<Order[]>([]);
  loadingOrders = signal<boolean>(true);

  // Form binding properties
  userName = '';
  userEmail = '';

  // Password change properties
  currentPassword = '';
  newPassword = '';
  newPasswordStrength = 0;
  confirmNewPassword = '';
  passwordError = '';
  passwordSuccess = '';
  changingPassword = false;
  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmNewPassword = false;

  ngOnInit() {
    const userData = this.authService.getUserData();
    if (userData) {
      this.user.set(userData);
      this.userName = userData.name;
      this.userEmail = userData.email;
    }
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getUserOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loadingOrders.set(false);
      },
      error: (err) => {
        console.error('Error loading orders', err);
        this.loadingOrders.set(false);
      }
    });
  }

  onAvatarSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.authService.uploadAvatar(file).subscribe({
        next: (result) => {
          if (result.success && result.imageUrl) {
            this.user.update(u => ({ ...u, avatarUrl: result.imageUrl }));
          }
        },
        error: (err) => console.error('Avatar upload error', err)
      });
    }
  }

  updateProfile() {
    this.authService.updateProfile(this.userName, this.userEmail).subscribe({
      next: (result) => {
        if (result.success) {
          console.log('Profile updated successfully');
          // Update the signal with new values
          this.user.update(current => ({
            ...current,
            name: this.userName,
            email: this.userEmail
          }));
        } else {
          console.error('Profile update failed:', result.message);
        }
      },
      error: (err) => {
        console.error('Error updating profile', err);
      }
    });
  }

  checkNewPasswordStrength() {
    const password = this.newPassword;
    let score = 0;
    if (!password) {
      this.newPasswordStrength = 0;
      return;
    }
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) || /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    this.newPasswordStrength = score;
  }

  changePassword() {
    this.passwordError = '';
    this.passwordSuccess = '';
    if (this.newPassword !== this.confirmNewPassword) {
      this.passwordError = 'New passwords do not match.';
      return;
    }
    if (this.newPassword.length < 6) {
      this.passwordError = 'New password must be at least 6 characters long.';
      return;
    }
    this.changingPassword = true;
    this.authService.updatePassword(this.currentPassword, this.newPassword).subscribe({
      next: (result) => {
        if (result.success) {
          this.passwordSuccess = 'Password changed successfully!';
          this.currentPassword = '';
          this.newPassword = '';
          this.confirmNewPassword = '';
        } else {
          this.passwordError = result.message || 'Password change failed.';
        }
        this.changingPassword = false;
      },
      error: (err) => {
        console.error('Error changing password', err);
        this.passwordError = 'An error occurred while changing password.';
        this.changingPassword = false;
      }
    });
  }

  logout() {
    this.authService.logout();
  }

  deleteAccount() {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone and you will lose your order history.')) {
      this.authService.deleteAccount().subscribe({
        next: (result) => {
          if (result.success) {
            alert('Your account has been successfully deleted.');
          } else {
            alert(result.message || 'Failed to delete account.');
          }
        },
        error: (err) => {
          console.error('Error deleting account', err);
          alert('An error occurred while deleting the account.');
        }
      });
    }
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-600 text-white';
      case 'processing': return 'bg-blue-600 text-white';
      case 'shipped': return 'bg-purple-600 text-white';
      case 'delivered': return 'bg-green-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
  }
}
