import { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { 
  TextInput, 
  Button, 
  Text, 
  RadioButton, 
  Checkbox,
  SegmentedButtons 
} from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Colors } from '../../constants/Colors';
import { validateRegistrationForm } from '../../utils/validation';
import { formatPrice } from '../../utils/helpers';

export default function RegisterScreen() {
  // Text Input States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Radio Button State (Gender)
  const [gender, setGender] = useState('');

  // Dropdown State (Country)
  const [country, setCountry] = useState('');

  // Date Picker State (Date of Birth)
  const [dateOfBirth, setDateOfBirth] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Slider State (Price Range)
  const [priceRange, setPriceRange] = useState([0, 5000]);

  // Checkbox States
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [newsletter, setNewsletter] = useState(false);

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const { register } = useAuth();
  const router = useRouter();

  // Countries list
  const countries = [
    'Select Country',
    'India',
    'United States',
    'United Kingdom',
    'Canada',
    'Australia',
    'Germany',
    'France',
    'Japan',
    'China',
    'Brazil',
  ];

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDateOfBirth(selectedDate);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleRegister = async () => {
    // Prepare data for validation
    const formData = {
      name,
      email,
      password,
      confirmPassword,
      phone,
      dateOfBirth: dateOfBirth.toISOString().split('T')[0],
      gender,
      address,
      country: country === 'Select Country' ? '' : country,
      termsAccepted,
    };

    // Validate form
    const validation = validateRegistrationForm(formData);

    if (!validation.isValid) {
      setErrors(validation.errors);
      Alert.alert('Validation Error', Object.values(validation.errors).join('\n'));
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await register(
        {
          name,
          email,
          phone,
          dateOfBirth: dateOfBirth.toISOString().split('T')[0],
          gender: gender as 'Male' | 'Female' | 'Other',
          address,
          country,
          priceRange: priceRange as [number, number],
          newsletter,
        },
        password
      );

      Alert.alert(
        'Success!',
        'Account created successfully! You can now login.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(main)'),
          },
        ]
      );
    } catch (error: any) {
      let errorMessage = 'Registration failed. Please try again.';

      if (error.message.includes('email-already-in-use')) {
        errorMessage = 'This email is already registered. Please login.';
      } else if (error.message.includes('invalid-email')) {
        errorMessage = 'Invalid email format.';
      } else if (error.message.includes('weak-password')) {
        errorMessage = 'Password is too weak. Use at least 6 characters.';
      }

      Alert.alert('Registration Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.headerContainer}>
        <Text variant="headlineMedium" style={styles.title}>
          Create Account
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Fill in your details to register
        </Text>
      </View>

      <View style={styles.formContainer}>
        {/* TEXT INPUTS */}
        
        {/* Name */}
        <TextInput
          label="Full Name *"
          value={name}
          onChangeText={setName}
          mode="outlined"
          error={!!errors.name}
          style={styles.input}
          left={<TextInput.Icon icon="account" />}
        />
        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

        {/* Email */}
        <TextInput
          label="Email *"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
          keyboardType="email-address"
          autoCapitalize="none"
          error={!!errors.email}
          style={styles.input}
          left={<TextInput.Icon icon="email" />}
        />
        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

        {/* Password */}
        <TextInput
          label="Password *"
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
        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

        {/* Confirm Password */}
        <TextInput
          label="Confirm Password *"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          mode="outlined"
          secureTextEntry={!showConfirmPassword}
          error={!!errors.confirmPassword}
          style={styles.input}
          left={<TextInput.Icon icon="lock-check" />}
          right={
            <TextInput.Icon
              icon={showConfirmPassword ? 'eye-off' : 'eye'}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            />
          }
        />
        {errors.confirmPassword && (
          <Text style={styles.errorText}>{errors.confirmPassword}</Text>
        )}

        {/* Phone */}
        <TextInput
          label="Phone Number *"
          value={phone}
          onChangeText={setPhone}
          mode="outlined"
          keyboardType="phone-pad"
          maxLength={10}
          error={!!errors.phone}
          style={styles.input}
          left={<TextInput.Icon icon="phone" />}
        />
        {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

        {/* RADIO BUTTONS - Gender */}
        <View style={styles.sectionContainer}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Gender *
          </Text>
          <RadioButton.Group onValueChange={setGender} value={gender}>
            <View style={styles.radioContainer}>
              <View style={styles.radioItem}>
                <RadioButton value="Male" />
                <Text onPress={() => setGender('Male')}>Male</Text>
              </View>
              <View style={styles.radioItem}>
                <RadioButton value="Female" />
                <Text onPress={() => setGender('Female')}>Female</Text>
              </View>
              <View style={styles.radioItem}>
                <RadioButton value="Other" />
                <Text onPress={() => setGender('Other')}>Other</Text>
              </View>
            </View>
          </RadioButton.Group>
          {errors.gender && <Text style={styles.errorText}>{errors.gender}</Text>}
        </View>

        {/* DROPDOWN - Country */}
        <View style={styles.sectionContainer}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Country *
          </Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={country}
              onValueChange={(itemValue) => setCountry(itemValue)}
              style={styles.picker}
            >
              {countries.map((countryName) => (
                <Picker.Item
                  key={countryName}
                  label={countryName}
                  value={countryName}
                />
              ))}
            </Picker>
          </View>
          {errors.country && <Text style={styles.errorText}>{errors.country}</Text>}
        </View>

        {/* DATE PICKER - Date of Birth */}
        <View style={styles.sectionContainer}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Date of Birth * (Must be 18+)
          </Text>
          <Button
            mode="outlined"
            onPress={() => setShowDatePicker(true)}
            icon="calendar"
            style={styles.dateButton}
          >
            {formatDate(dateOfBirth)}
          </Button>
          {showDatePicker && (
            <DateTimePicker
              value={dateOfBirth}
              mode="date"
              display="default"
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )}
          {errors.dateOfBirth && (
            <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
          )}
        </View>

        {/* Address */}
        <TextInput
          label="Address *"
          value={address}
          onChangeText={setAddress}
          mode="outlined"
          multiline
          numberOfLines={3}
          error={!!errors.address}
          style={styles.input}
          left={<TextInput.Icon icon="home" />}
        />
        {errors.address && <Text style={styles.errorText}>{errors.address}</Text>}

        {/* SLIDER - Price Range */}
        <View style={styles.sectionContainer}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Preferred Price Range
          </Text>
          <Text style={styles.priceRangeText}>
            {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
          </Text>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={10000}
            step={500}
            value={priceRange[1]}
            onValueChange={(value) => setPriceRange([0, value])}
            minimumTrackTintColor={Colors.light.primary}
            maximumTrackTintColor={Colors.light.border}
            thumbTintColor={Colors.light.primary}
          />
        </View>

        {/* CHECKBOXES */}
        <View style={styles.checkboxContainer}>
          <Checkbox
            status={termsAccepted ? 'checked' : 'unchecked'}
            onPress={() => setTermsAccepted(!termsAccepted)}
          />
          <Text
            style={styles.checkboxLabel}
            onPress={() => setTermsAccepted(!termsAccepted)}
          >
            I accept the Terms & Conditions *
          </Text>
        </View>
        {errors.terms && <Text style={styles.errorText}>{errors.terms}</Text>}

        <View style={styles.checkboxContainer}>
          <Checkbox
            status={newsletter ? 'checked' : 'unchecked'}
            onPress={() => setNewsletter(!newsletter)}
          />
          <Text
            style={styles.checkboxLabel}
            onPress={() => setNewsletter(!newsletter)}
          >
            Subscribe to newsletter
          </Text>
        </View>

        {/* Register Button */}
        <Button
          mode="contained"
          onPress={handleRegister}
          loading={loading}
          disabled={loading}
          style={styles.button}
        >
          Register
        </Button>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text>Already have an account? </Text>
          <Text
            style={styles.loginLink}
            onPress={() => router.push('/(auth)/login')}
          >
            Login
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
    paddingBottom: 40,
  },
  headerContainer: {
    marginBottom: 24,
    marginTop: 10,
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
    marginBottom: 8,
    marginLeft: 12,
  },
  sectionContainer: {
    marginVertical: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: '600',
  },
  radioContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  dateButton: {
    marginTop: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  priceRangeText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.primary,
    marginBottom: 8,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  checkboxLabel: {
    flex: 1,
    marginLeft: 8,
  },
  button: {
    marginTop: 24,
    paddingVertical: 6,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginLink: {
    color: Colors.light.primary,
    fontWeight: 'bold',
  },
});