import { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, Checkbox } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Colors } from '../../constants/Colors';
import { validateLoginForm } from '../../utils/validation';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    // Validate form
    const validation = validateLoginForm(email, password);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      Alert.alert('Validation Error', Object.values(validation.errors).join('\n'));
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await login(email, password);
      
      // Success - navigation will be handled automatically by auth state change
      Alert.alert('Success', 'Logged in successfully!');
    } catch (error: any) {
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.message.includes('user-not-found')) {
        errorMessage = 'No account found with this email.';
      } else if (error.message.includes('wrong-password')) {
        errorMessage = 'Incorrect password.';
      } else if (error.message.includes('invalid-email')) {
        errorMessage = 'Invalid email format.';
      } else if (error.message.includes('too-many-requests')) {
        errorMessage = 'Too many failed attempts. Please try again later.';
      }
      
      Alert.alert('Login Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.headerContainer}>
        <Text variant="headlineMedium" style={styles.title}>
          Welcome Back!
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Login to continue shopping
        </Text>
      </View>

      <View style={styles.formContainer}>
        {/* Email Input */}
        <TextInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
          keyboardType="email-address"
          autoCapitalize="none"
          error={!!errors.email}
          style={styles.input}
          left={<TextInput.Icon icon="email" />}
        />
        {errors.email && (
          <Text style={styles.errorText}>{errors.email}</Text>
        )}

        {/* Password Input */}
        <TextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          mode="outlined"
          secureTextEntry={!showPassword}
          error={!!errors.password}
          style={styles.input}
          left={<TextInput.Icon icon="lock" />}
          right={
            <TextInput.Icon
              icon={showPassword ? 'eye-off' : 'eye'}
              onPress={() => setShowPassword(!showPassword)}
            />
          }
        />
        {errors.password && (
          <Text style={styles.errorText}>{errors.password}</Text>
        )}

        {/* Remember Me Checkbox */}
        <View style={styles.checkboxContainer}>
          <Checkbox
            status={rememberMe ? 'checked' : 'unchecked'}
            onPress={() => setRememberMe(!rememberMe)}
          />
          <Text onPress={() => setRememberMe(!rememberMe)}>Remember me</Text>
        </View>

        {/* Login Button */}
        <Button
          mode="contained"
          onPress={handleLogin}
          loading={loading}
          disabled={loading}
          style={styles.button}
        >
          Login
        </Button>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <Text>Don't have an account? </Text>
          <Text
            style={styles.registerLink}
            onPress={() => router.push('/(auth)/register')}
          >
            Register
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  contentContainer: {
    padding: 20,
  },
  headerContainer: {
    marginBottom: 30,
    marginTop: 20,
  },
  title: {
    fontWeight: 'bold',
    color: Colors.light.primary,
    marginBottom: 8,
  },
  subtitle: {
    color: Colors.light.textSecondary,
  },
  formContainer: {
    width: '100%',
  },
  input: {
    marginBottom: 8,
  },
  errorText: {
    color: Colors.light.error,
    fontSize: 12,
    marginBottom: 12,
    marginLeft: 12,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  button: {
    marginTop: 16,
    paddingVertical: 6,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  registerLink: {
    color: Colors.light.primary,
    fontWeight: 'bold',
  },
});