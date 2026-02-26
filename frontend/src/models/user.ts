
export interface User {
  id: number;
  name: string;
  email: string;
  password?: string; // Optional for security when stored in state
  role?: string;
}
