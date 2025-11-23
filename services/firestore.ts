import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { APP_CONFIG } from '../constants/config';
import { Cart, CartItem, Wishlist, WishlistItem, Order, Product } from '../types';
import { convertToINR, generateOrderId } from '../utils/helpers';

// ============================================================================
// CART OPERATIONS
// ============================================================================

/**
 * Get user's cart from Firestore
 */
export const getCart = async (userId: string): Promise<Cart | null> => {
  try {
    const cartRef = doc(db, APP_CONFIG.collections.cart, userId);
    const cartSnap = await getDoc(cartRef);

    if (cartSnap.exists()) {
      return cartSnap.data() as Cart;
    }
    return null;
  } catch (error) {
    console.error('Error getting cart:', error);
    throw error;
  }
};

/**
 * Add product to cart
 */
export const addToCart = async (
  userId: string,
  product: Product,
  quantity: number = 1
): Promise<void> => {
  try {
    const cartRef = doc(db, APP_CONFIG.collections.cart, userId);
    const cartSnap = await getDoc(cartRef);

    const priceInINR = product.price > 1000 ? product.price : convertToINR(product.price);
    const newItem: CartItem = {
      productId: product.id,
      title: product.title,
      price: priceInINR,
      image: product.thumbnail,
      quantity,
      addedAt: new Date(),
    };

    if (cartSnap.exists()) {
      const cart = cartSnap.data() as Cart;
      const existingItemIndex = cart.items.findIndex(
        (item) => item.productId === product.id
      );

      if (existingItemIndex > -1) {
        // Product already in cart, update quantity
        cart.items[existingItemIndex].quantity += quantity;
        
        // Ensure quantity doesn't exceed max
        if (cart.items[existingItemIndex].quantity > APP_CONFIG.maxQuantityPerProduct) {
          cart.items[existingItemIndex].quantity = APP_CONFIG.maxQuantityPerProduct;
        }
      } else {
        // Add new item
        cart.items.push(newItem);
      }

      // Recalculate totals
      const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      const subtotal = cart.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      await updateDoc(cartRef, {
        items: cart.items,
        totalItems,
        subtotal,
        updatedAt: serverTimestamp(),
      });
    } else {
      // Create new cart
      const newCart: Cart = {
        userId,
        items: [newItem],
        totalItems: quantity,
        subtotal: priceInINR * quantity,
        updatedAt: new Date(),
      };

      await setDoc(cartRef, newCart);
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
};

/**
 * Update cart item quantity
 */
export const updateCartItemQuantity = async (
  userId: string,
  productId: number,
  quantity: number
): Promise<void> => {
  try {
    const cartRef = doc(db, APP_CONFIG.collections.cart, userId);
    const cartSnap = await getDoc(cartRef);

    if (!cartSnap.exists()) return;

    const cart = cartSnap.data() as Cart;
    const itemIndex = cart.items.findIndex((item) => item.productId === productId);

    if (itemIndex === -1) return;

    // Update quantity
    cart.items[itemIndex].quantity = quantity;

    // Recalculate totals
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    await updateDoc(cartRef, {
      items: cart.items,
      totalItems,
      subtotal,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating cart quantity:', error);
    throw error;
  }
};

/**
 * Remove item from cart
 */
export const removeFromCart = async (
  userId: string,
  productId: number
): Promise<void> => {
  try {
    const cartRef = doc(db, APP_CONFIG.collections.cart, userId);
    const cartSnap = await getDoc(cartRef);

    if (!cartSnap.exists()) return;

    const cart = cartSnap.data() as Cart;
    cart.items = cart.items.filter((item) => item.productId !== productId);

    // Recalculate totals
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    await updateDoc(cartRef, {
      items: cart.items,
      totalItems,
      subtotal,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw error;
  }
};

/**
 * Clear entire cart
 */
export const clearCart = async (userId: string): Promise<void> => {
  try {
    const cartRef = doc(db, APP_CONFIG.collections.cart, userId);
    await updateDoc(cartRef, {
      items: [],
      totalItems: 0,
      subtotal: 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error clearing cart:', error);
    throw error;
  }
};

// ============================================================================
// WISHLIST OPERATIONS
// ============================================================================

/**
 * Get user's wishlist from Firestore
 */
export const getWishlist = async (userId: string): Promise<Wishlist | null> => {
  try {
    const wishlistRef = doc(db, APP_CONFIG.collections.wishlist, userId);
    const wishlistSnap = await getDoc(wishlistRef);

    if (wishlistSnap.exists()) {
      return wishlistSnap.data() as Wishlist;
    }
    return null;
  } catch (error) {
    console.error('Error getting wishlist:', error);
    throw error;
  }
};

/**
 * Add product to wishlist
 */
export const addToWishlist = async (
  userId: string,
  product: Product
): Promise<void> => {
  try {
    const wishlistRef = doc(db, APP_CONFIG.collections.wishlist, userId);
    const wishlistSnap = await getDoc(wishlistRef);

    const priceInINR = product.price > 1000 ? product.price : convertToINR(product.price);

    const newItem: WishlistItem = {
      productId: product.id,
      title: product.title,
      price: priceInINR,
      image: product.thumbnail,
      rating: product.rating,
      addedAt: new Date(),
    };

    if (wishlistSnap.exists()) {
      const wishlist = wishlistSnap.data() as Wishlist;
      
      // Check if already in wishlist
      const exists = wishlist.items.some((item) => item.productId === product.id);
      if (exists) return;

      wishlist.items.push(newItem);

      await updateDoc(wishlistRef, {
        items: wishlist.items,
        updatedAt: serverTimestamp(),
      });
    } else {
      // Create new wishlist
      const newWishlist: Wishlist = {
        userId,
        items: [newItem],
        updatedAt: new Date(),
      };

      await setDoc(wishlistRef, newWishlist);
    }
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    throw error;
  }
};

/**
 * Remove product from wishlist
 */
export const removeFromWishlist = async (
  userId: string,
  productId: number
): Promise<void> => {
  try {
    const wishlistRef = doc(db, APP_CONFIG.collections.wishlist, userId);
    const wishlistSnap = await getDoc(wishlistRef);

    if (!wishlistSnap.exists()) return;

    const wishlist = wishlistSnap.data() as Wishlist;
    wishlist.items = wishlist.items.filter((item) => item.productId !== productId);

    await updateDoc(wishlistRef, {
      items: wishlist.items,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    throw error;
  }
};

/**
 * Check if product is in wishlist
 */
export const isInWishlist = async (
  userId: string,
  productId: number
): Promise<boolean> => {
  try {
    const wishlist = await getWishlist(userId);
    if (!wishlist) return false;
    return wishlist.items.some((item) => item.productId === productId);
  } catch (error) {
    console.error('Error checking wishlist:', error);
    return false;
  }
};

// ============================================================================
// ORDER OPERATIONS
// ============================================================================

/**
 * Create new order
 */
export const createOrder = async (
  userId: string,
  cart: Cart,
  deliveryAddress: any,
  paymentMethod: string
): Promise<string> => {
  try {
    const orderId = generateOrderId();
    const orderRef = doc(db, APP_CONFIG.collections.orders, orderId);

    // Calculate totals
    const subtotal = cart.subtotal;
    const delivery = subtotal >= APP_CONFIG.freeDeliveryThreshold ? 0 : APP_CONFIG.deliveryCharge;
    const tax = subtotal * APP_CONFIG.taxRate;
    const total = subtotal + delivery + tax;

    const order: Order = {
      orderId,
      userId,
      items: cart.items,
      subtotal,
      tax,
      delivery,
      total,
      status: 'Pending',
      deliveryAddress,
      paymentMethod,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(orderRef, order);
    return orderId;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

/**
 * Get all user orders
 */
export const getUserOrders = async (userId: string): Promise<Order[]> => {
  try {
    const ordersRef = collection(db, APP_CONFIG.collections.orders);
    const q = query(
      ordersRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    const orders: Order[] = [];
    querySnapshot.forEach((doc) => {
      orders.push(doc.data() as Order);
    });

    return orders;
  } catch (error) {
    console.error('Error getting orders:', error);
    throw error;
  }
};

/**
 * Update order status
 */
export const updateOrderStatus = async (
  orderId: string,
  status: 'Pending' | 'Delivered' | 'Cancelled'
): Promise<void> => {
  try {
    const orderRef = doc(db, APP_CONFIG.collections.orders, orderId);
    await updateDoc(orderRef, {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

/**
 * Cancel order (only if pending)
 */
export const cancelOrder = async (orderId: string): Promise<void> => {
  try {
    const orderRef = doc(db, APP_CONFIG.collections.orders, orderId);
    const orderSnap = await getDoc(orderRef);

    if (!orderSnap.exists()) throw new Error('Order not found');

    const order = orderSnap.data() as Order;
    if (order.status !== 'Pending') {
      throw new Error('Only pending orders can be cancelled');
    }

    await updateDoc(orderRef, {
      status: 'Cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    throw error;
  }
};