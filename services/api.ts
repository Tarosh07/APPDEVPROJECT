import axios from 'axios';
import { APP_CONFIG } from '../constants/config';
import { Product } from '../types';

const api = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  timeout: APP_CONFIG.apiTimeout,
});

/**
 * Fetch all products
 */
export const fetchAllProducts = async (): Promise<Product[]> => {
  try {
    const response = await api.get('/products?limit=100');
    return response.data.products;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

/**
 * Fetch products by category
 */
export const fetchProductsByCategory = async (category: string): Promise<Product[]> => {
  try {
    const response = await api.get(`/products/category/${category}`);
    return response.data.products;
  } catch (error) {
    console.error('Error fetching products by category:', error);
    throw error;
  }
};

/**
 * Fetch single product by ID
 */
export const fetchProductById = async (id: number): Promise<Product> => {
  try {
    const response = await api.get(`/products/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    throw error;
  }
};

/**
 * Search products by query
 */
export const searchProducts = async (query: string): Promise<Product[]> => {
  try {
    const response = await api.get(`/products/search?q=${query}`);
    return response.data.products;
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
};

/**
 * Fetch all clothing categories
 */
export const fetchClothingProducts = async (): Promise<Product[]> => {
  try {
    const clothingCategories = APP_CONFIG.categories.map(cat => cat.id);
    const allProducts: Product[] = [];

    // Fetch products from each clothing category
    for (const category of clothingCategories) {
      try {
        const products = await fetchProductsByCategory(category);
        allProducts.push(...products);
      } catch (error) {
        console.log(`Category ${category} not found, skipping...`);
      }
    }

    return allProducts;
  } catch (error) {
    console.error('Error fetching clothing products:', error);
    throw error;
  }
};