import { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Searchbar, ActivityIndicator } from 'react-native-paper';
import { useAuth } from '../../contexts/AuthContext';
import { Colors } from '../../constants/Colors';
import { fetchClothingProducts } from '../../services/api';
import { Product } from '../../types';
import { getGreeting } from '../../utils/helpers';
import ProductCard from '../../components/ProductCard';
import { useLocalSearchParams } from 'expo-router';   // ✅ ADDED


export default function HomeScreen() {
  const { user, userProfile } = useAuth();
  const params = useLocalSearchParams();              // ✅ ADDED

  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // ⬇️ LOAD PRODUCTS — now reloads when category changes
  useEffect(() => {
    loadProducts();
  }, [params.category]); // ✅ UPDATED DEPENDENCY


  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await fetchClothingProducts();
      setProducts(data);
      setFilteredProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  // ⬇️ SEARCH filtering (works normally)
  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (!query.trim()) {
      // If search is cleared AND category is active → filter by category
      if (params.category) {
        const filtered = products.filter(
          (p) => p.category === params.category
        );
        setFilteredProducts(filtered);
        return;
      }

      setFilteredProducts(products);
      return;
    }

    const filtered = products.filter(
      (product) =>
        product.title.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase())
    );

    setFilteredProducts(filtered);
  };

  // ⬇️ CATEGORY FILTERING EFFECT — NEW
  useEffect(() => {
    if (params.category) {
      const filtered = products.filter(
        (p) => p.category === params.category
      );
      setFilteredProducts(filtered);
      setSearchQuery('');            // Clear search when category changes
    }
  }, [params.category, products]);   // ✅ ADDED EFFECT


  const renderProduct = ({ item }: { item: Product }) => (
    <ProductCard product={item} onWishlistChange={loadProducts} />
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  const displayName =
    userProfile?.name || user?.email?.split('@')[0] || 'User';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.greeting}>
          {getGreeting()}!
        </Text>
        <Text variant="bodyLarge" style={styles.userName}>
          {displayName}
        </Text>
      </View>

      {/* Search Bar */}
      <Searchbar
        placeholder="Search products..."
        onChangeText={handleSearch}
        value={searchQuery}
        style={styles.searchBar}
      />

      {/* Product List */}
      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.productList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.light.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text variant="titleMedium">No products found</Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              {searchQuery ? 'Item out of stock' : 'Try searching for something'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: Colors.light.textSecondary,
  },
  header: {
    padding: 20,
    backgroundColor: Colors.light.surface,
  },
  greeting: {
    fontWeight: 'bold',
  },
  userName: {
    color: Colors.light.textSecondary,
  },
  searchBar: {
    margin: 16,
    backgroundColor: Colors.light.surface,
  },
  productList: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptySubtext: {
    marginTop: 8,
    color: Colors.light.textSecondary,
  },
});