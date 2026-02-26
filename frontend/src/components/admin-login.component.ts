import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8 bg-surface p-8 rounded-xl border border-gray-700 shadow-2xl">
        <div>
          <h2 class="mt-6 text-center text-3xl font-extrabold text-white">Admin Sign in</h2>
          <p class="mt-2 text-center text-sm text-gray-400">
            Enter your admin credentials
          </p>
        </div>
        <form class="mt-8 space-y-6" [formGroup]="adminLoginForm" (ngSubmit)="onSubmit()">
          <div class="rounded-md shadow-sm -space-y-px">
            <div class="mb-4">
              <label for="email-address" class="block text-sm font-medium text-gray-400 mb-1">Email address</label>
              <input formControlName="email" id="email-address" name="email" type="email" autocomplete="email" required class="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-dark focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" placeholder="Enter admin email">
            </div>
            <div>
              <label for="password" class="block text-sm font-medium text-gray-400 mb-1">Password</label>
              <div class="relative">
                <input formControlName="password" id="password" name="password" [type]="showPassword ? 'text' : 'password'" autocomplete="current-password" required class="appearance-none rounded-lg relative block w-full px-3 py-2 pr-10 border border-gray-600 placeholder-gray-500 text-white bg-dark focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" placeholder="Enter admin password">
                <button type="button" (click)="showPassword = !showPassword" class="absolute right-0 top-1/2 transform -translate-y-1/2 pr-3 flex items-center text-gray-400 hover:text-primary z-20 transition-transform duration-200 active:scale-90" [title]="showPassword ? 'Hide Password' : 'Show Password'">
                  <i class="fas" [class.fa-eye]="!showPassword" [class.fa-eye-slash]="showPassword"></i>
                </button>
              </div>
            </div>
          </div>

          <div>
            <button type="submit" [disabled]="adminLoginForm.invalid || loading" class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              {{ loading ? 'Signing in...' : 'Sign in as Admin' }}
            </button>
          </div>

          @if (errorMessage) {
            <div class="text-sm text-center text-red-500 mb-4">
              {{ errorMessage }}
            </div>
          }

          <div class="text-center">
            <button type="button" (click)="goToUserLogin()" class="font-medium text-primary hover:text-secondary transition-colors">
              Back to User Login
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminLoginComponent {
  private fb: FormBuilder = inject(FormBuilder);
  authService = inject(AuthService);
  router = inject(Router);

  adminLoginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  errorMessage = '';
  loading = false;
  showPassword = false;

  onSubmit() {
    this.errorMessage = '';
    if (this.adminLoginForm.valid) {
      const { email, password } = this.adminLoginForm.value;
      if (email && password) {
        this.loading = true;
        this.authService.login(email, password).subscribe({
          next: (result) => {
            if (result.success) {
              // Check if user is admin
              const user = this.authService.currentUser();
              if (user && user.role === 'admin') {
                this.router.navigate(['/admin']);
              } else {
                this.errorMessage = 'Access denied. Admin privileges required.';
                this.authService.logout(false);
              }
            } else {
              this.errorMessage = result.message || 'Login failed';
            }
            this.loading = false;
          },
          error: (err) => {
            console.error('Login error', err);
            this.errorMessage = 'An error occurred during login';
            this.loading = false;
          }
        });
      }
    } else {
      this.errorMessage = 'Please fill in all required fields correctly.';
    }
  }

  goToUserLogin() {
    this.router.navigate(['/login']);
  }
}
