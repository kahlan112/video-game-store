export interface WishlistItem {
  id: number;
  userId: number;
  gameId: number;
  addedDate: string;
  game?: Game;
}

export interface Game {
  id: number;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  rating: number;
  genre: string;
  releaseDate: string;
  isAvailable: boolean;
}
