import { Game } from './game';

export interface Order {
  id: number;
  userId: string;
  orderItems: OrderItem[];
  totalAmount: number;
  orderDate: string;
  status: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  gameId: number;
  game: Game;
  quantity: number;
  price: number;
}
