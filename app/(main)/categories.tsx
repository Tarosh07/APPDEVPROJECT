import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Text, List, Divider } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { APP_CONFIG } from '../../constants/config';

export default function CategoriesScreen() {
  const router = useRouter();

  const handleCategoryPress = (categoryId: string) => {
    // Navigate to home with category filter
    router.push({
      pathname: '/(main)',
      params: { category: categoryId },
    });
  };

  const renderCategory = ({ item }: { item: any }) => (
    <TouchableOpacity onPress={() => handleCategoryPress(item.id)}>
      <List.Item
        title={item.name}
        left={props => (
          <MaterialCommunityIcons
            name={item.icon as any}
            size={24}
            color={Colors.light.primary}
            style={{ marginLeft: 16 }}
          />
        )}
        right={props => <List.Icon {...props} icon="chevron-right" />}
      />
      <Divider />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Shop by Category
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Browse our clothing collection
        </Text>
      </View>

      <FlatList
        data={APP_CONFIG.categories}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    padding: 20,
    backgroundColor: Colors.light.surface,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: Colors.light.textSecondary,
  },
  list: {
    paddingVertical: 8,
  },
});