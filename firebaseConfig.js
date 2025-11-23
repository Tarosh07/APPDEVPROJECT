// firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAJaiU2cV8BZFNIPn6Q4coV4F3eLw83274",
  authDomain: "shoppingcartapp-1682a.firebaseapp.com",
  projectId: "shoppingcartapp-1682a",
  storageBucket: "shoppingcartapp-1682a.firebasestorage.app",
  messagingSenderId: "1091958814152",
  appId: "1:1091958814152:web:b07d1d2e052e99f5297cfd"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication with AsyncStorage persistence
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
export const db = getFirestore(app);

export default app;