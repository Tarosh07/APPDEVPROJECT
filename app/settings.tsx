import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, List, Switch, Divider, Button } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { Colors } from '../constants/Colors';
import { APP_CONFIG } from '../constants/config';

export default function SettingsScreen() {
  const { userProfile, updateUserProfile } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    if (userProfile) {
      setDarkMode(userProfile.theme === 'dark');
      setLanguage(userProfile.language || 'en');
    }
  }, [userProfile]);

  const handleThemeToggle = async () => {
    const newTheme = darkMode ? 'light' : 'dark';
    try {
      await updateUserProfile({ theme: newTheme as 'light' | 'dark' });
      setDarkMode(!darkMode);
      Alert.alert('Theme Updated', `Switched to ${newTheme} mode`);
    } catch (error) {
      Alert.alert('Error', 'Failed to update theme');
    }
  };

  const handleLanguageChange = () => {
    Alert.alert(
      'Select Language',
      'Choose your preferred language',
      [
        {
          text: 'English',
          onPress: async () => {
            try {
              await updateUserProfile({ language: 'en' });
              setLanguage('en');
              Alert.alert('Language Updated', 'Language set to English');
            } catch (error) {
              Alert.alert('Error', 'Failed to update language');
            }
          },
        },
        {
          text: 'हिंदी (Hindi)',
          onPress: () => {
            Alert.alert('Coming Soon', 'Hindi language support will be added soon');
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const showAboutApp = () => {
    Alert.alert(
      APP_CONFIG.appName,
      `${APP_CONFIG.tagline}\n\nVersion: ${APP_CONFIG.appVersion}\nDeveloper: ${APP_CONFIG.developerName}\nContact: ${APP_CONFIG.contactEmail}`,
      [{ text: 'OK' }]
    );
  };

  const showPrivacyPolicy = () => {
    Alert.alert(
      'Privacy Policy',
      'Privacy Policy\n\n' +
      'Your privacy is important to us. This policy outlines how we collect, use, and protect your personal information.\n\n' +
      '1. Information Collection\n' +
      'We collect information you provide during registration and shopping.\n\n' +
      '2. Data Usage\n' +
      'Your data is used to provide shopping services and improve your experience.\n\n' +
      '3. Data Security\n' +
      'We use Firebase security to protect your information.\n\n' +
      '4. Your Rights\n' +
      'You can update or delete your data anytime from your profile.',
      [{ text: 'OK' }]
    );
  };

  const showTermsConditions = () => {
    Alert.alert(
      'Terms & Conditions',
      'Terms & Conditions\n\n' +
      '1. Acceptance of Terms\n' +
      'By using this app, you agree to these terms.\n\n' +
      '2. User Account\n' +
      'You are responsible for maintaining account security.\n\n' +
      '3. Shopping\n' +
      'All purchases are subject to product availability.\n\n' +
      '4. Returns & Refunds\n' +
      'Please contact support for return policies.\n\n' +
      '5. Modifications\n' +
      'We reserve the right to update these terms.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Appearance */}
      <List.Section>
        <List.Subheader>Appearance</List.Subheader>
        <List.Item
          title="Dark Mode"
          description="Toggle dark theme"
          left={props => <List.Icon {...props} icon="theme-light-dark" />}
          right={() => (
            <Switch value={darkMode} onValueChange={handleThemeToggle} />
          )}
        />
      </List.Section>

      <Divider />

      {/* Language */}
      <List.Section>
        <List.Subheader>Language</List.Subheader>
        <List.Item
          title="Language"
          description={language === 'en' ? 'English' : 'हिंदी'}
          left={props => <List.Icon {...props} icon="translate" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={handleLanguageChange}
        />
        <Text style={styles.hint}>
          Note: App is currently in English. Full Hindi support coming soon.
        </Text>
      </List.Section>

      <Divider />

      {/* About */}
      <List.Section>
        <List.Subheader>About</List.Subheader>
        <List.Item
          title="About App"
          description="App information"
          left={props => <List.Icon {...props} icon="information" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={showAboutApp}
        />
        <List.Item
          title="Privacy Policy"
          description="How we handle your data"
          left={props => <List.Icon {...props} icon="shield-account" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={showPrivacyPolicy}
        />
        <List.Item
          title="Terms & Conditions"
          description="Terms of service"
          left={props => <List.Icon {...props} icon="file-document" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={showTermsConditions}
        />
      </List.Section>

      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>
          {APP_CONFIG.appName} v{APP_CONFIG.appVersion}
        </Text>
        <Text style={styles.copyrightText}>
          Made with ❤️ by {APP_CONFIG.developerName}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  hint: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  versionContainer: {
    alignItems: 'center',
    padding: 24,
  },
  versionText: {
    color: Colors.light.textSecondary,
    marginBottom: 4,
  },
  copyrightText: {
    color: Colors.light.textSecondary,
    fontSize: 12,
  },
});