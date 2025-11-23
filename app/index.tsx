import { View, StyleSheet, Image } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';
import { APP_CONFIG } from '../constants/config';
import { Colors } from '../constants/Colors';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Auto-navigate after 2 seconds
    const timer = setTimeout(() => {
      if (!loading) {
        if (user) {
          router.replace('/(main)');
        } else {
          // Stay on splash - user can choose to login/register
        }
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [user, loading]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text variant="headlineMedium">Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* App Logo/Icon - You can add an image here */}
      <View style={styles.logoContainer}>
        <Text variant="displayLarge" style={styles.appName}>
          {APP_CONFIG.appName}
        </Text>
        <Text variant="titleMedium" style={styles.tagline}>
          {APP_CONFIG.tagline}
        </Text>
      </View>

      {/* Action Buttons */}
      {!user && (
        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={() => router.push('/(auth)/login')}
            style={styles.button}
          >
            Login
          </Button>
          
          <Button
            mode="outlined"
            onPress={() => router.push('/(auth)/register')}
            style={styles.button}
          >
            Register
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  appName: {
    fontWeight: 'bold',
    color: Colors.light.primary,
    marginBottom: 10,
  },
  tagline: {
  color: Colors.light.textSecondary,
  fontStyle: 'italic',
  textAlign: 'center',  // ADD THIS
  paddingHorizontal: 20,  // ADD THIS
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  button: {
    marginVertical: 8,
  },
});