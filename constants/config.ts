export const APP_CONFIG = {
  // App identity
  appName: 'StyleHub',
  tagline: 'Your Fashion Destination',
  appVersion: '1.0.0',
  developerName: 'Tarosh',
  contactEmail: 'support@stylehub.com',
  
  // API Configuration
  apiBaseUrl: 'https://dummyjson.com',
  apiTimeout: 10000, // 10 seconds
  
  // Currency settings
  currency: 'INR',
  currencySymbol: '₹',
  usdToInrRate: 83, // 1 USD = 83 INR (approximate)
  
  // Shopping settings
  deliveryCharge: 50,
  freeDeliveryThreshold: 500,
  taxRate: 0, // 0% tax (as per requirements)
  maxQuantityPerProduct: 10,
  
  // Clothing categories from DummyJSON
  categories: [
    { id: 'womens-dresses', name: "Women's Dresses", icon: 'tshirt-crew-outline' },  // FIXED: was 'dress'
    { id: 'mens-shirts', name: "Men's Shirts", icon: 'tshirt-crew' },
    { id: 'womens-tops', name: "Women's Tops", icon: 'hanger' },
    { id: 'mens-shoes', name: "Men's Shoes", icon: 'shoe-formal' },
    { id: 'womens-shoes', name: "Women's Shoes", icon: 'shoe-heel' },
    { id: 'womens-bags', name: "Women's Bags", icon: 'bag-personal' },
    { id: 'womens-jewellery', name: "Women's Jewellery", icon: 'diamond-stone' },
    { id: 'mens-watches', name: "Men's Watches", icon: 'watch' },
    { id: 'womens-watches', name: "Women's Watches", icon: 'watch-variant' },
    { id: 'sunglasses', name: 'Sunglasses', icon: 'sunglasses' },
  ],
  
  // Validation rules
  validation: {
    minPasswordLength: 6,
    phoneNumberLength: 10,
    minAge: 18,
    maxNameLength: 50,
    maxAddressLength: 200,
  },
  
  // Firebase collections
  collections: {
    users: 'users',
    cart: 'cart',
    wishlist: 'wishlist',
    orders: 'orders',
    products: 'products',
  },
  
  // Order statuses
  orderStatus: {
    pending: 'Pending',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  },
  
  // Language options
  languages: [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी (Hindi)' },
  ],
  
  // Theme options
  themes: ['light', 'dark'],
};