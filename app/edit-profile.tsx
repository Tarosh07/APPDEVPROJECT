import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, RadioButton, Text } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { Colors } from '../constants/Colors';
import { validateProfileForm } from '../utils/validation';

export default function EditProfileScreen() {
  const { userProfile, updateUserProfile } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState(new Date());
  const [gender, setGender] = useState('');
  const [country, setCountry] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name);
      setPhone(userProfile.phone);
      setAddress(userProfile.address);
      setGender(userProfile.gender);
      setCountry(userProfile.country);
      setDateOfBirth(new Date(userProfile.dateOfBirth));
    }
  }, [userProfile]);

  const countries = [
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
    setShowDatePicker(false);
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

  const handleSave = async () => {
    const formData = {
      name,
      phone,
      address,
      dateOfBirth: dateOfBirth.toISOString().split('T')[0],
    };

    const validation = validateProfileForm(formData);

    if (!validation.isValid) {
      setErrors(validation.errors);
      Alert.alert('Validation Error', Object.values(validation.errors).join('\n'));
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await updateUserProfile({
        name,
        phone,
        address,
        dateOfBirth: dateOfBirth.toISOString().split('T')[0],
        gender: gender as 'Male' | 'Female' | 'Other',
        country,
      });

      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text variant="titleLarge" style={styles.title}>
        Edit Your Profile
      </Text>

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

      {/* Gender */}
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
      </View>

      {/* Country */}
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
              <Picker.Item key={countryName} label={countryName} value={countryName} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Date of Birth */}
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
        {errors.dateOfBirth && <Text style={styles.errorText}>{errors.dateOfBirth}</Text>}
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

      {/* Save Button */}
      <Button
        mode="contained"
        onPress={handleSave}
        loading={loading}
        disabled={loading}
        style={styles.saveButton}
      >
        Save Changes
      </Button>

      <Button mode="text" onPress={() => router.back()} style={styles.cancelButton}>
        Cancel
      </Button>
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
  title: {
    fontWeight: 'bold',
    marginBottom: 20,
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
  saveButton: {
    marginTop: 24,
    paddingVertical: 8,
  },
  cancelButton: {
    marginTop: 8,
  },
});