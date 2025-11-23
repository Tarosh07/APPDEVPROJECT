import { APP_CONFIG } from '../constants/config';
import { CartItem } from '../types';

/**
 * Convert USD price to INR and format
 * Example: 50 USD -> ₹4,150
 */
export const formatPrice = (priceInUSD: number): string => {
  const priceInINR = Math.round(priceInUSD * APP_CONFIG.usdToInrRate);
  return `${APP_CONFIG.currencySymbol}${priceInINR.toLocaleString('en-IN')}`;
};

/**
 * Convert USD to INR (number only, no formatting)
 */
export const convertToINR = (priceInUSD: number): number => {
  return Math.round(priceInUSD * APP_CONFIG.usdToInrRate);
};

/**
 * Format date to readable string
 * Example: 2024-11-23 -> Nov 23, 2024
 */
export const formatDate = (date: Date | any): string => {
  if (!date) return '';
  
  const dateObj = date.toDate ? date.toDate() : new Date(date);
  
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Format date with time
 * Example: Nov 23, 2024 at 2:30 PM
 */
export const formatDateTime = (date: Date | any): string => {
  if (!date) return '';
  
  const dateObj = date.toDate ? date.toDate() : new Date(date);
  
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Generate unique order ID
 * Example: ORD-2024-001
 */
export const generateOrderId = (): string => {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${year}-${randomNum}`;
};

/**
 * Calculate cart totals
 */
export const calculateCartTotal = (items: CartItem[]) => {
  // Calculate subtotal (sum of all item prices * quantities)
  const subtotal = items.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
  
  // Tax (0% as per requirements)
  const tax = subtotal * APP_CONFIG.taxRate;
  
  // Delivery charge
  let delivery = APP_CONFIG.deliveryCharge;
  
  // Free delivery if subtotal >= threshold
  if (subtotal >= APP_CONFIG.freeDeliveryThreshold) {
    delivery = 0;
  }
  
  // Total
  const total = subtotal + tax + delivery;
  
  return {
    subtotal: Math.round(subtotal),
    tax: Math.round(tax),
    delivery,
    total: Math.round(total),
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
  };
};

/**
 * Truncate text to specified length
 * Example: "Long text here..." (max 20 chars)
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Format phone number
 * Example: 9876543210 -> +91 98765 43210
 */
export const formatPhoneNumber = (phone: string): string => {
  if (!phone) return '';
  
  // Remove any non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as +91 XXXXX XXXXX
  if (cleaned.length === 10) {
    return `+91 ${cleaned.substring(0, 5)} ${cleaned.substring(5)}`;
  }
  
  return phone;
};

/**
 * Check if string is empty or whitespace
 */
export const isEmpty = (value: string | null | undefined): boolean => {
  return !value || value.trim().length === 0;
};

/**
 * Calculate discount price
 */
export const calculateDiscountPrice = (originalPrice: number, discountPercentage: number): number => {
  return Math.round(originalPrice * (1 - discountPercentage / 100));
};

/**
 * Get greeting based on time of day
 */
export const getGreeting = (): string => {
  const hour = new Date().getHours();
  
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};