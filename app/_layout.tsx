import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { Colors } from '../constants/Colors';
import { ThemeMode } from '../types';

// Custom theme based on our colors
const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: Colors.light.primary,
    background: Colors.light.background,
    surface: Colors.light.surface,
    text: Colors.light.text,
  },
};

const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: Colors.dark.primary,
    background: Colors.dark.background,
    surface: Colors.dark.surface,
    text: Colors.dark.text,
  },
};

function RootLayoutNav() {
  const { user, userProfile, loading } = useAuth();
  const [theme, setTheme] = useState<ThemeMode>('light');

  // Update theme based on user preference
  useEffect(() => {
    if (userProfile?.theme) {
      setTheme(userProfile.theme);
    }
  }, [userProfile]);

  if (loading) {
    // Show loading screen while checking auth
    return null;
  }

  const paperTheme = theme === 'dark' ? darkTheme : lightTheme;

  return (
    <PaperProvider theme={paperTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(main)" options={{ headerShown: false }} />
        <Stack.Screen 
          name="product-details" 
          options={{ 
            presentation: 'modal',
            headerShown: true,
            title: 'Product Details'
          }} 
        />
        <Stack.Screen 
          name="orders" 
          options={{ 
            headerShown: true,
            title: 'Orders History'
          }} 
        />
        <Stack.Screen 
          name="settings" 
          options={{ 
            headerShown: true,
            title: 'Settings'
          }} 
        />
        <Stack.Screen 
          name="edit-profile" 
          options={{ 
            headerShown: true,
            title: 'Edit Profile'
          }} 
        />
      </Stack>
    </PaperProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}