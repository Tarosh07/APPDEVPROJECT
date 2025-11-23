export interface User {
  uid: string;
  email: string;
  name: string;
  phone: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
  country: string;
  priceRange: [number, number];
  theme: 'light' | 'dark';
  language: 'en' | 'hi';
  newsletter: boolean;
  createdAt: any;
  updatedAt: any;
}

// Product types
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

// Cart types
export interface CartItem {
  productId: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
  addedAt: any;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  updatedAt: any;
}

// Wishlist types
export interface WishlistItem {
  productId: number;
  title: string;
  price: number;
  image: string;
  rating: number;
  addedAt: any;
}

export interface Wishlist {
  userId: string;
  items: WishlistItem[];
  updatedAt: any;
}

// Order types
export interface OrderItem {
  productId: number;
  title: string;
  price: number;
  quantity: number;
  image: string;
}

export interface DeliveryAddress {
  name: string;
  phone: string;
  address: string;
  country: string;
}

export interface Order {
  orderId: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  delivery: number;
  total: number;
  status: 'Pending' | 'Delivered' | 'Cancelled';
  deliveryAddress: DeliveryAddress;
  paymentMethod: string;
  createdAt: any;
  updatedAt: any;
}

// Form validation types
export interface ValidationResult {
  isValid: boolean;
  errors: { [key: string]: string };
}

// Theme types
export type ThemeMode = 'light' | 'dark';