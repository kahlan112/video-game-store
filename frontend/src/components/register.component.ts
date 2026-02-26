
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8 bg-surface p-8 rounded-xl border border-gray-700 shadow-2xl">
        <div>
          <h2 class="mt-6 text-center text-3xl font-extrabold text-white">Create a new account</h2>
          <p class="mt-2 text-center text-sm text-gray-400">
            Already have an account? <a routerLink="/login" class="font-medium text-primary hover:text-secondary transition-colors">Sign in</a>
          </p>
        </div>
        <form class="mt-8 space-y-6" [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="rounded-md shadow-sm -space-y-px">
            <div class="mb-4">
              <label for="name" class="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
              <input formControlName="name" id="name" type="text" required class="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-dark focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm">
            </div>
            <div class="mb-4">
              <label for="email-address" class="block text-sm font-medium text-gray-400 mb-1">Email address</label>
              <input formControlName="email" id="email-address" type="email" required class="appearance-none rounded-lg relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-dark focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm">
            </div>
            <div class="mb-4">
              <label for="password" class="block text-sm font-medium text-gray-400 mb-1">Password</label>
              <div class="relative">
                <input formControlName="password" id="password" [type]="showPassword ? 'text' : 'password'" required class="appearance-none rounded-lg relative block w-full px-3 py-2 pr-10 border border-gray-600 placeholder-gray-500 text-white bg-dark focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm" (input)="checkPasswordStrength()">
                <button type="button" (click)="showPassword = !showPassword" class="absolute right-0 top-1/2 transform -translate-y-1/2 pr-3 flex items-center text-gray-400 hover:text-primary z-20 transition-transform duration-200 active:scale-90" [title]="showPassword ? 'Hide Password' : 'Show Password'">
                  <i class="fas" [class.fa-eye]="!showPassword" [class.fa-eye-slash]="showPassword"></i>
                </button>
              </div>
              <!-- Password Strength Meter -->
              <div class="mt-2 flex gap-1 h-1.5">
                <div class="flex-1 rounded-full transition-colors duration-300" [ngClass]="passwordStrength >= 1 ? (passwordStrength === 1 ? 'bg-red-500' : (passwordStrength === 2 ? 'bg-yellow-500' : (passwordStrength === 3 ? 'bg-blue-400' : 'bg-green-500'))) : 'bg-gray-700'"></div>
                <div class="flex-1 rounded-full transition-colors duration-300" [ngClass]="passwordStrength >= 2 ? (passwordStrength === 2 ? 'bg-yellow-500' : (passwordStrength === 3 ? 'bg-blue-400' : 'bg-green-500')) : 'bg-gray-700'"></div>
                <div class="flex-1 rounded-full transition-colors duration-300" [ngClass]="passwordStrength >= 3 ? (passwordStrength === 3 ? 'bg-blue-400' : 'bg-green-500') : 'bg-gray-700'"></div>
                <div class="flex-1 rounded-full transition-colors duration-300" [ngClass]="passwordStrength >= 4 ? 'bg-green-500' : 'bg-gray-700'"></div>
              </div>
              <p class="text-xs mt-1 text-right text-gray-400" *ngIf="passwordStrength > 0">
                {{ passwordStrength === 1 ? 'Weak' : (passwordStrength === 2 ? 'Fair' : (passwordStrength === 3 ? 'Good' : 'Strong')) }}
              </p>
            </div>
            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-400 mb-1">Confirm Password</label>
              <div class="relative">
                <input formControlName="confirmPassword" id="confirmPassword" [type]="showConfirmPassword ? 'text' : 'password'" required class="appearance-none rounded-lg relative block w-full px-3 py-2 pr-10 border border-gray-600 placeholder-gray-500 text-white bg-dark focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm">
                <button type="button" (click)="showConfirmPassword = !showConfirmPassword" class="absolute right-0 top-1/2 transform -translate-y-1/2 pr-3 flex items-center text-gray-400 hover:text-primary z-20 transition-transform duration-200 active:scale-90" [title]="showConfirmPassword ? 'Hide Password' : 'Show Password'">
                  <i class="fas" [class.fa-eye]="!showConfirmPassword" [class.fa-eye-slash]="showConfirmPassword"></i>
                </button>
              </div>
            </div>
          </div>

          @if (errorMessage) {
            <div class="text-sm text-center text-red-500 mb-4">
              {{ errorMessage }}
            </div>
          }

          <div>
            <button type="submit" [disabled]="registerForm.invalid" class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              Register
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class RegisterComponent {
  // Explicitly typing FormBuilder fixes the 'Property group does not exist on type unknown' error
  private fb: FormBuilder = inject(FormBuilder);
  authService = inject(AuthService);
  router = inject(Router);
  errorMessage = '';
  showPassword = false;
  passwordStrength = 0;
  showConfirmPassword = false;

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(form: any) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  checkPasswordStrength() {
    const password = this.registerForm.get('password')?.value || '';
    let score = 0;
    if (!password) {
      this.passwordStrength = 0;
      return;
    }
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) || /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    this.passwordStrength = score;
  }

  onSubmit() {
    this.errorMessage = '';

    this.checkPasswordStrength();
    if (this.passwordStrength < 2) {
      const password = this.registerForm.get('password')?.value || '';
      if (password.length < 6) {
        this.errorMessage = 'Password must be at least 6 characters long.';
      } else {
        const missing = [];
        if (!/[A-Z]/.test(password) && !/[0-9]/.test(password)) missing.push('numbers or uppercase letters');
        if (!/[^A-Za-z0-9]/.test(password)) missing.push('symbols');

        this.errorMessage = missing.length > 0
          ? `Password is too weak. Try adding ${missing.join(' or ')}.`
          : 'Password is too weak. Try making it longer.';
      }
      return;
    }

    if (this.registerForm.valid) {
      const { name, email, password, confirmPassword } = this.registerForm.value;
      if (name && email && password && confirmPassword) {
        this.authService.register(name, email, password, confirmPassword).subscribe(result => {
          if (result.success) {
            this.router.navigate(['/login']);
          } else {
            this.errorMessage = result.message || 'Registration failed. Please try again.';
          }
        });
      }
    } else {
      this.errorMessage = 'Please fill in all required fields correctly.';
    }
  }
}
