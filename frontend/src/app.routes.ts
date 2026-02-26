import { Routes } from '@angular/router';
import { GameListComponent } from './components/game-list.component';
import { GameDetailsComponent } from './components/game-details.component';
import { LoginComponent } from './components/login.component';
import { RegisterComponent } from './components/register.component';
import { CartComponent } from './components/cart.component';
import { WishlistComponent } from './components/wishlist.component';
import { AdminComponent } from './components/admin.component';
import { ProfileComponent } from './components/profile.component';
import { AdminLoginComponent } from './components/admin-login.component';
import { AuthGuard, AdminGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: '', component: GameListComponent },
  { path: 'game/:id', component: GameDetailsComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'cart', component: CartComponent, canActivate: [AuthGuard] },
  { path: 'wishlist', component: WishlistComponent, canActivate: [AuthGuard] },
  { path: 'admin-login', component: AdminLoginComponent },
  { path: 'admin', component: AdminComponent, canActivate: [AdminGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '' }
];
