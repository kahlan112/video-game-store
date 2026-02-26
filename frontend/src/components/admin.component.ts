import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from '../services/game.service';
import { Game } from '../models/game';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 class="text-4xl font-extrabold text-white tracking-tight">
            Admin <span class="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">Panel</span>
          </h1>
          <p class="mt-2 text-gray-400">Manage games in the store</p>
        </div>
        <button
          (click)="showAddForm = !showAddForm"
          class="bg-primary hover:bg-violet-700 text-white font-bold py-2 px-4 rounded-full transition-all duration-200 transform active:scale-95">
          {{ showAddForm ? 'Cancel' : 'Add New Game' }}
        </button>
      </div>

      @if (showAddForm) {
        <div class="bg-surface rounded-lg p-6 mb-8 border border-gray-700">
          <h2 class="text-2xl font-bold text-white mb-4">Add New Game</h2>
          <form (ngSubmit)="addGame()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1">Name</label>
              <input type="text" [(ngModel)]="newGame.name" name="name" required
                     class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1">Price</label>
              <input type="number" [(ngModel)]="newGame.price" name="price" step="0.01" required
                     class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-300 mb-1">Description</label>
              <textarea [(ngModel)]="newGame.description" name="description" rows="3" required
                        class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary"></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1">Genre</label>
              <input type="text" [(ngModel)]="newGame.genre" name="genre" required
                     class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1">Image URL</label>
              <input type="url" [(ngModel)]="newGame.imageUrl" name="imageUrl" required
                     class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1">Rating</label>
              <input type="number" [(ngModel)]="newGame.rating" name="rating" step="0.1" min="0" max="5" required
                     class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-1">Release Date</label>
              <input type="date" [(ngModel)]="newGame.releaseDate" name="releaseDate" required
                     class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
            </div>
            <div class="md:col-span-2 flex justify-end space-x-4">
              <button type="button" (click)="showAddForm = false"
                      class="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                Cancel
              </button>
              <button type="submit"
                      class="bg-primary hover:bg-violet-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                Add Game
              </button>
            </div>
          </form>
        </div>
      }

      @if (loading()) {
        <div class="text-center py-8">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        </div>
      } @else {
        <div class="bg-surface rounded-lg overflow-hidden border border-gray-700">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-800">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Game</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Price</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Genre</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Rating</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-700">
                @for (game of games(); track game.id) {
                  <tr class="hover:bg-gray-800/50">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <img [src]="game.imageUrl" [alt]="game.name" class="h-10 w-10 rounded-lg object-cover mr-3">
                        <div>
                          <div class="text-sm font-medium text-white">{{ game.name }}</div>
                          <div class="text-sm text-gray-400 truncate max-w-xs">{{ game.description }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-white">\${{ game.price }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{{ game.genre }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-yellow-400">{{ game.rating }}/5</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button (click)="editGame(game)"
                              class="text-blue-400 hover:text-blue-300 transition-colors">Edit</button>
                      <button (click)="deleteGame(game.id)"
                              class="text-red-400 hover:text-red-300 transition-colors">Delete</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      @if (editingGame) {
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-surface rounded-lg p-6 w-full max-w-2xl mx-4 border border-gray-700">
            <h2 class="text-2xl font-bold text-white mb-4">Edit Game</h2>
            <form (ngSubmit)="updateGame()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Name</label>
                <input type="text" [(ngModel)]="editingGame.name" name="editName" required
                       class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Price</label>
                <input type="number" [(ngModel)]="editingGame.price" name="editPrice" step="0.01" required
                       class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              </div>
              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea [(ngModel)]="editingGame.description" name="editDescription" rows="3" required
                          class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary"></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Genre</label>
                <input type="text" [(ngModel)]="editingGame.genre" name="editGenre" required
                       class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Image URL</label>
                <input type="url" [(ngModel)]="editingGame.imageUrl" name="editImageUrl" required
                       class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Rating</label>
                <input type="number" [(ngModel)]="editingGame.rating" name="editRating" step="0.1" min="0" max="5" required
                       class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-300 mb-1">Release Date</label>
                <input type="date" [(ngModel)]="editingGame.releaseDate" name="editReleaseDate" required
                       class="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 focus:outline-none focus:border-primary">
              </div>
              <div class="md:col-span-2 flex justify-end space-x-4">
                <button type="button" (click)="cancelEdit()"
                        class="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                  Cancel
                </button>
                <button type="submit"
                        class="bg-primary hover:bg-violet-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                  Update Game
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `
})
export class AdminComponent {
  gameService = inject(GameService);
  games = signal<Game[]>([]);
  loading = signal<boolean>(true);
  showAddForm = false;
  editingGame: Game | null = null;

  newGame: Game = {
    id: 0,
    name: '',
    price: 0,
    description: '',
    genre: '',
    imageUrl: '',
    rating: 0,
    releaseDate: new Date().toISOString().split('T')[0],
    isAvailable: true
  };

  constructor() {
    this.loadGames();
  }

  loadGames() {
    this.gameService.getGames().subscribe(data => {
      this.games.set(data);
      this.loading.set(false);
    });
  }

  addGame() {
    // Convert release date to ISO string for backend compatibility
    const gameToAdd = {
      ...this.newGame,
      releaseDate: new Date(this.newGame.releaseDate).toISOString()
    };
    this.gameService.createGame(gameToAdd).subscribe({
      next: () => {
        this.loadGames();
        this.showAddForm = false;
        this.resetNewGame();
      },
      error: (err) => console.error('Error adding game', err)
    });
  }

  editGame(game: Game) {
    this.editingGame = { ...game };
  }

  updateGame() {
    if (this.editingGame) {
      this.gameService.updateGame(this.editingGame.id, this.editingGame).subscribe({
        next: () => {
          this.loadGames();
          this.editingGame = null;
        },
        error: (err) => console.error('Error updating game', err)
      });
    }
  }

  deleteGame(id: number) {
    if (confirm('Are you sure you want to delete this game?')) {
      this.gameService.deleteGame(id).subscribe({
        next: () => this.loadGames(),
        error: (err) => console.error('Error deleting game', err)
      });
    }
  }

  cancelEdit() {
    this.editingGame = null;
  }

  private resetNewGame() {
    this.newGame = {
      id: 0,
      name: '',
      price: 0,
      description: '',
      genre: '',
      imageUrl: '',
      rating: 0,
      releaseDate: new Date().toISOString().split('T')[0],
      isAvailable: true
    };
  }
}
