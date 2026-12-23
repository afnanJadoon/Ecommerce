export interface Product {
  id: number;
  name: string;
  price: number;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  customer: string;
  items: CartItem[];
  total: number;
  createdAt: string;
}

export interface Review {
  id: number;
  productId: number;
  comment: string;
  rating: number;
  createdAt: string;
}

export interface ShopData {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  reviews: Review[];
}
