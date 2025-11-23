import AsyncStorage from '@react-native-async-storage/async-storage';

const REMEMBER_EMAIL_KEY = '@remember_email';

/**
 * Save email for "Remember Me" functionality
 */
export const saveRememberEmail = async (email: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(REMEMBER_EMAIL_KEY, email);
  } catch (error) {
    console.error('Error saving email:', error);
  }
};

/**
 * Get remembered email
 */
export const getRememberEmail = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(REMEMBER_EMAIL_KEY);
  } catch (error) {
    console.error('Error getting email:', error);
    return null;
  }
};

/**
 * Clear remembered email
 */
export const clearRememberEmail = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(REMEMBER_EMAIL_KEY);
  } catch (error) {
    console.error('Error clearing email:', error);
  }
};