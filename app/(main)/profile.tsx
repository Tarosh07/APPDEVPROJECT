import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Button, List, Avatar, Divider } from 'react-native-paper';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { getGreeting } from '../../utils/helpers';

export default function ProfileScreen() {
  const { user, userProfile, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              // FIXED: Navigate to splash screen root
              router.replace('/');
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <Avatar.Text
          size={80}
          label={userProfile?.name ? userProfile.name.substring(0, 2).toUpperCase() : 'U'}
          style={styles.avatar}
        />
        <Text variant="headlineSmall" style={styles.name}>
          {getGreeting()}, {userProfile?.name || user?.email?.split('@')[0] || 'User'}!
        </Text>
        <Text variant="bodyMedium" style={styles.email}>
          {user?.email}
        </Text>
      </View>

      <Divider style={styles.divider} />

      {/* Menu Options */}
      <List.Section>
        <List.Item
  title="Edit Profile"
  description="Update your information"
  left={props => <List.Icon {...props} icon="account-edit" />}
  right={props => <List.Icon {...props} icon="chevron-right" />}
  onPress={() => router.push('/edit-profile')}  // CHANGED
/>

<List.Item
  title="Orders History"
  description="View your past orders"
  left={props => <List.Icon {...props} icon="package-variant" />}
  right={props => <List.Icon {...props} icon="chevron-right" />}
  onPress={() => router.push('/orders')}  // CHANGED
/>

<List.Item
  title="Settings"
  description="App preferences"
  left={props => <List.Icon {...props} icon="cog" />}
  right={props => <List.Icon {...props} icon="chevron-right" />}
  onPress={() => router.push('/settings')}  // CHANGED
/>

<List.Item
  title="Change Password"
  description="Update your password"
  left={props => <List.Icon {...props} icon="lock-reset" />}
  right={props => <List.Icon {...props} icon="chevron-right" />}
  onPress={() => Alert.alert('Coming Soon', 'Password change feature - Phase 4')}  // Keep this one as coming soon
/>
      </List.Section>

      <Divider style={styles.divider} />

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <Button
          mode="contained"
          onPress={handleLogout}
          icon="logout"
          buttonColor={Colors.light.error}
          style={styles.logoutButton}
        >
          Logout
        </Button>
      </View>

      {/* App Info */}
      <View style={styles.footer}>
        <Text variant="bodySmall" style={styles.footerText}>
          StyleHub v1.0.0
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
  header: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: Colors.light.surface,
  },
  avatar: {
    backgroundColor: Colors.light.primary,
  },
  name: {
    marginTop: 16,
    fontWeight: 'bold',
  },
  email: {
    marginTop: 4,
    color: Colors.light.textSecondary,
  },
  divider: {
    marginVertical: 8,
  },
  logoutContainer: {
    padding: 20,
  },
  logoutButton: {
    marginVertical: 8,
  },
  footer: {
    alignItems: 'center',
    padding: 20,
  },
  footerText: {
    color: Colors.light.textSecondary,
  },
});