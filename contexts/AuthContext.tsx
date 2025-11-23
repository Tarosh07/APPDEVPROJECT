import React, { createContext, useState, useContext, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
  updatePassword,
  deleteUser as firebaseDeleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';
import { doc, setDoc, getDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { User } from '../types';
import { APP_CONFIG } from '../constants/config';

interface AuthContextType {
  user: FirebaseUser | null;
  userProfile: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Partial<User>, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<User>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Fetch user profile from Firestore
        await fetchUserProfile(firebaseUser.uid);
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Fetch user profile from Firestore
  const fetchUserProfile = async (uid: string) => {
    try {
      const userDoc = await getDoc(doc(db, APP_CONFIG.collections.users, uid));
      if (userDoc.exists()) {
        setUserProfile(userDoc.data() as User);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  // Login function
  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Register function
  const register = async (userData: Partial<User>, password: string) => {
    try {
      // Create auth account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        userData.email!,
        password
      );

      // Create user profile in Firestore
      const newUser: User = {
        uid: userCredential.user.uid,
        email: userData.email!,
        name: userData.name!,
        phone: userData.phone!,
        dateOfBirth: userData.dateOfBirth!,
        gender: userData.gender!,
        address: userData.address!,
        country: userData.country!,
        priceRange: userData.priceRange || [0, 10000],
        theme: 'light',
        language: 'en',
        newsletter: userData.newsletter || false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(doc(db, APP_CONFIG.collections.users, userCredential.user.uid), newUser);
      
      // Initialize empty cart
      await setDoc(doc(db, APP_CONFIG.collections.cart, userCredential.user.uid), {
        userId: userCredential.user.uid,
        items: [],
        totalItems: 0,
        subtotal: 0,
        updatedAt: new Date(),
      });
      
      // Initialize empty wishlist
      await setDoc(doc(db, APP_CONFIG.collections.wishlist, userCredential.user.uid), {
        userId: userCredential.user.uid,
        items: [],
        updatedAt: new Date(),
      });

    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Update user profile
  const updateUserProfile = async (updates: Partial<User>) => {
    if (!user) throw new Error('No user logged in');

    try {
      const userRef = doc(db, APP_CONFIG.collections.users, user.uid);
      await setDoc(userRef, {
        ...updates,
        updatedAt: new Date(),
      }, { merge: true });

      // Refresh profile
      await fetchUserProfile(user.uid);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Change password
  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!user || !user.email) throw new Error('No user logged in');

    try {
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Delete account
  const deleteAccount = async (password: string) => {
    if (!user || !user.email) throw new Error('No user logged in');

    try {
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(user, credential);

      // Delete user data from Firestore
      await deleteDoc(doc(db, APP_CONFIG.collections.users, user.uid));
      await deleteDoc(doc(db, APP_CONFIG.collections.cart, user.uid));
      await deleteDoc(doc(db, APP_CONFIG.collections.wishlist, user.uid));

      // Delete all user's orders
      const ordersQuery = query(
        collection(db, APP_CONFIG.collections.orders),
        where('userId', '==', user.uid)
      );
      const ordersSnapshot = await getDocs(ordersQuery);
      ordersSnapshot.forEach(async (orderDoc) => {
        await deleteDoc(orderDoc.ref);
      });

      // Delete auth account
      await firebaseDeleteUser(user);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Refresh user profile
  const refreshUserProfile = async () => {
    if (user) {
      await fetchUserProfile(user.uid);
    }
  };

  const value: AuthContextType = {
    user,
    userProfile,
    loading,
    login,
    register,
    logout,
    updateUserProfile,
    changePassword,
    deleteAccount,
    refreshUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};