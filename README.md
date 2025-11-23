# StyleHub - Your Fashion Destination 🛍️

A full-featured e-commerce shopping cart mobile application built with React Native (Expo) and Firebase.

## 📱 Features

### Authentication
- ✅ User Registration with Email/Password
- ✅ Login with Email/Password
- ✅ Firebase Authentication
- ✅ Persistent login sessions
- ✅ Secure logout

### Shopping Features
- ✅ Browse clothing products (fetched from DummyJSON API)
- ✅ Product search functionality
- ✅ Category-wise filtering (10 clothing categories)
- ✅ Product details view with images
- ✅ Add products to cart
- ✅ Wishlist functionality
- ✅ Quantity adjustment (min 1, max 10)
- ✅ Shopping cart with price calculations
- ✅ Checkout process
- ✅ Order placement

### Order Management
- ✅ Orders history
- ✅ Order status management (Pending → Delivered)
- ✅ Cancel pending orders
- ✅ Unique order IDs

### Profile Management
- ✅ View user profile
- ✅ Edit profile information
- ✅ Settings (Theme, Language)
- ✅ Dark mode support
- ✅ Logout functionality

### Data Persistence
- ✅ All data stored in Firebase Firestore
- ✅ Real-time data synchronization
- ✅ Cart persists across sessions
- ✅ Wishlist syncs across devices

## 🛠️ Tech Stack

- **Framework:** React Native (Expo SDK 54)
- **Language:** TypeScript
- **Backend:** Firebase (Authentication + Firestore)
- **UI Library:** React Native Paper (Material Design)
- **Navigation:** Expo Router
- **API:** DummyJSON (for product data)
- **State Management:** React Context API
- **Icons:** Expo Vector Icons (MaterialCommunityIcons)

## 📦 Dependencies
```json
{
  "@react-navigation/native": "^7.1.21",
  "@react-navigation/bottom-tabs": "^7.8.6",
  "@react-navigation/drawer": "^7.7.4",
  "@react-navigation/native-stack": "^7.7.0",
  "react-native-paper": "^5.14.5",
  "firebase": "^12.6.0",
  "axios": "^1.13.2",
  "@react-native-async-storage/async-storage": "^2.2.0",
  "@react-native-community/datetimepicker": "latest",
  "@react-native-picker/picker": "latest",
  "@react-native-community/slider": "latest",
  "expo": "~54.0.0",
  "expo-router": "^6.0.15",
  "react": "19.1.0",
  "react-native": "0.81.5"
}
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for emulator) OR Expo Go app on physical device
- Firebase account (free)

### Installation Steps

1. **Clone the repository**
```bash
   git clone <your-repo-url>
   cd ShoppingCartApp
```

2. **Install dependencies**
```bash
   npm install
```

3. **Firebase Setup**

   a. Create a Firebase project at https://console.firebase.google.com
   
   b. Enable Authentication (Email/Password)
   
   c. Create Firestore Database (start in test mode, location: asia-south1)
   
   d. Update Firestore Security Rules:
```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /cart/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /orders/{orderId} {
         allow read, write: if request.auth != null;
       }
       match /wishlist/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /products/{productId} {
         allow read: if true;
         allow write: if false;
       }
     }
   }
```
   
   e. Create Firestore Composite Index for Orders:
   - Collection: `orders`
   - Field 1: `userId` (Ascending)
   - Field 2: `createdAt` (Descending)
   
   f. Get your Firebase configuration and update `firebaseConfig.js`:
```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
```

4. **Run the app**
```bash
   npx expo start
```
   
   Then:
   - Press `a` for Android emulator
   - Or scan QR code with Expo Go app on your phone

## 📱 App Screens

1. **Splash Screen** - Welcome screen with Login/Register
2. **Login Screen** - Email/password authentication
3. **Register Screen** - Complete registration form with validation
4. **Home Screen** - Product grid with search and wishlist
5. **Categories Screen** - Browse by clothing category
6. **Product Details** - Full product information and add to cart
7. **Cart Screen** - Shopping cart with quantity controls
8. **Wishlist Screen** - Saved favorite products
9. **Checkout Screen** - Order summary and payment method
10. **Orders Screen** - Order history and status management
11. **Profile Screen** - User information and menu
12. **Edit Profile** - Update user details
13. **Settings Screen** - App preferences (theme, language)

## 📂 Project Structure
```
ShoppingCartApp/
├── app/                        # App screens and navigation
│   ├── (auth)/                # Authentication screens
│   ├── (main)/                # Main app tabs
│   ├── _layout.tsx            # Root navigation
│   ├── index.tsx              # Splash screen
│   ├── product-details.tsx    # Product details
│   ├── checkout.tsx           # Checkout
│   ├── orders.tsx             # Orders history
│   ├── settings.tsx           # Settings
│   └── edit-profile.tsx       # Edit profile
├── components/                 # Reusable components
│   ├── ProductCard.tsx
│   └── CartItem.tsx
├── services/                   # API and Firebase services
│   ├── api.ts                 # DummyJSON API
│   ├── auth.ts                # Auth helpers
│   └── firestore.ts           # Firestore CRUD
├── contexts/                   # React Context
│   └── AuthContext.tsx        # Authentication state
├── constants/                  # App constants
│   ├── Colors.ts              # Theme colors
│   └── config.ts              # App configuration
├── utils/                      # Helper functions
│   ├── helpers.ts             # Utility functions
│   └── validation.ts          # Form validation
├── types/                      # TypeScript types
│   └── index.ts
├── firebaseConfig.js          # Firebase initialization
├── package.json               # Dependencies
└── README.md                  # This file
```

## 🎨 Features Demonstration

### Registration Form (Experiment 7 - All Input Types)
- ✅ Text Inputs (Name, Email, Password, Phone, Address)
- ✅ Radio Buttons (Gender selection)
- ✅ Dropdown (Country selection)
- ✅ Date Picker (Date of Birth - 18+ validation)
- ✅ Slider (Price range preference)
- ✅ Checkboxes (Terms & Conditions, Newsletter)

### Navigation (Experiment 8)
- ✅ Bottom Tab Navigation (5 tabs)
- ✅ Drawer Navigation (Orders, Settings, Logout)
- ✅ Stack Navigation (Product Details, Checkout, etc.)

### Firestore CRUD Operations (Experiment 10)
- ✅ Create: Add to cart, wishlist, create orders, user registration
- ✅ Read: Fetch cart, wishlist, orders, user profile
- ✅ Update: Update quantities, order status, profile info
- ✅ Delete: Remove from cart/wishlist, cancel orders, delete account

### REST API Integration (Experiment 11)
- ✅ Fetch products from DummyJSON API
- ✅ Search products
- ✅ Filter by category
- ✅ Display in cards with images

### Firebase Authentication (Experiment 12)
- ✅ Email/Password registration
- ✅ Email/Password login
- ✅ Session persistence
- ✅ Secure logout

## 💰 Currency & Pricing

- All prices displayed in Indian Rupees (₹)
- USD to INR conversion rate: ₹83
- Delivery charges: ₹50 (Free above ₹500)
- Tax: ₹0 (as per requirements)

## 🔒 Security

- Firebase Authentication for secure login
- Firestore Security Rules enforce data access control
- Users can only access their own data (cart, wishlist, orders)
- Passwords stored securely via Firebase Auth

## 📝 Validation

- Email format validation
- Password minimum 6 characters
- Phone number 10 digits
- Age 18+ validation
- All required fields checked
- Form validation on registration and profile edit

## 🎯 Key Achievements

✅ **5+ Screens:** 13 unique screens
✅ **Authentication:** Complete Firebase Auth implementation
✅ **Firestore:** All CRUD operations working
✅ **Navigation:** Tab + Drawer + Stack navigation
✅ **UI Library:** React Native Paper (Material Design)
✅ **REST API:** DummyJSON integration
✅ **Form Inputs:** All 6 input types (text, radio, dropdown, date, slider, checkbox)
✅ **Data Persistence:** Cart, wishlist, orders sync across devices
✅ **Real-time Updates:** Firestore real-time synchronization

## 🐛 Troubleshooting

**Firebase Errors:**
- Ensure Firebase config is correctly set in `firebaseConfig.js`
- Check Firestore security rules are published
- Verify Composite Index is created for orders collection

**Build Errors:**
- Run `npx expo start --clear` to clear cache
- Delete `node_modules` and run `npm install` again
- Ensure all dependencies are installed

**Network Errors:**
- Check internet connection
- DummyJSON API requires network access

## 👨‍💻 Developer

**Name:** Tarosh Gadkar
**Email:** taroshgadkar8@gmail.com
**Project:** Shopping Cart Mobile Application
**Course:** Mobile Application Development

## 📄 License

This project is created for educational purposes as part of a college mini-project.

## 🙏 Acknowledgments

- DummyJSON API for product data
- Firebase for backend services
- React Native Paper for UI components
- Expo for development framework