
import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from '../services/game.service';
import { GameCardComponent } from './game-card.component';
import { Game } from '../models/game';

@Component({
  selector: 'app-game-list',
  standalone: true,
  imports: [CommonModule, FormsModule, GameCardComponent],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      <div class="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 class="text-4xl font-extrabold text-white tracking-tight">
            Featured <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Games</span>
          </h1>
          <p class="mt-2 text-gray-400">Explore our collection of the highest rated titles.</p>
        </div>

        <!-- Search/Filter -->
        <div class="mt-4 md:mt-0 flex flex-col md:flex-row gap-4">
          <div class="relative">
            <input type="text" [(ngModel)]="searchTerm" placeholder="Search games..." class="bg-surface border border-gray-700 text-white rounded-full px-4 py-2 pl-10 focus:outline-none focus:border-primary w-full md:w-64">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-500 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <!-- Advanced Filters -->
          <div class="flex flex-wrap gap-2">
            <select [(ngModel)]="selectedGenre" (change)="onFilterChange()" class="bg-surface border border-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              <option value="">All Genres</option>
            <option *ngFor="let genre of availableGenres(); track genre" [value]="genre">{{ genre }}</option>
            </select>

            <select [(ngModel)]="sortBy" (change)="onFilterChange()" class="bg-surface border border-gray-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              <option value="name">Sort by Name</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Rating</option>
            </select>

            <button (click)="clearFilters()" class="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg transition-colors">
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (n of [1,2,3,4,5,6,7,8]; track n) {
            <div class="bg-surface rounded-lg h-96 animate-pulse"></div>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (game of filteredGames(); track game.id) {
            <app-game-card [game]="game"></app-game-card>
          }
        </div>
      }
    </div>
  `
})
export class GameListComponent {
  gameService = inject(GameService);
  games = signal<Game[]>([]);
  loading = signal<boolean>(true);
  searchTerm = signal<string>('');
  selectedGenre = signal<string>('');
  sortBy = signal<string>('name');

  availableGenres = computed(() => {
    const genres = new Set(this.games().map(game => game.genre));
    return Array.from(genres).sort();
  });

  filteredGames = computed(() => {
    let filtered = this.games();

    // Search filter
    const term = this.searchTerm().toLowerCase();
    if (term) {
      filtered = filtered.filter(game =>
        game.name.toLowerCase().includes(term) ||
        game.genre.toLowerCase().includes(term) ||
        game.description.toLowerCase().includes(term)
      );
    }

    // Genre filter
    const genre = this.selectedGenre();
    if (genre) {
      filtered = filtered.filter(game => game.genre === genre);
    }

    // Sorting
    const sort = this.sortBy();
    filtered = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  });

  constructor() {
    this.gameService.getGames().subscribe(data => {
      this.games.set(data);
      this.loading.set(false);
    });
  }

  onFilterChange() {
    // Trigger computed signal update
    this.searchTerm.set(this.searchTerm());
  }

  onSearchChange() {
    // Trigger computed signal update
    this.searchTerm.set(this.searchTerm());
  }

  clearFilters() {
    this.searchTerm.set('');
    this.selectedGenre.set('');
    this.sortBy.set('name');
  }
}
