import { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Image, Alert } from 'react-native';
import { Text, Card, Button, IconButton, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Colors } from '../../constants/Colors';
import { Wishlist } from '../../types';
import { getWishlist, removeFromWishlist, addToCart } from '../../services/firestore';
import { formatPrice } from '../../utils/helpers';
import { fetchProductById } from '../../services/api';

export default function WishlistScreen() {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const wishlistData = await getWishlist(user.uid);
      setWishlist(wishlistData);
    } catch (error) {
      console.error('Error loading wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId: number) => {
    if (!user) return;

    Alert.alert(
      'Remove from Wishlist',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeFromWishlist(user.uid, productId);
              await loadWishlist();
            } catch (error) {
              Alert.alert('Error', 'Failed to remove item');
            }
          },
        },
      ]
    );
  };

  const handleAddToCart = async (productId: number) => {
    if (!user) return;

    try {
      const product = await fetchProductById(productId);
      await addToCart(user.uid, product, 1);
      Alert.alert('Success', 'Added to cart!');
    } catch (error) {
      Alert.alert('Error', 'Failed to add to cart');
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <Card style={styles.card}>
      <View style={styles.container}>
        <Image source={{ uri: item.image }} style={styles.image} />
        
        <View style={styles.details}>
          <Text variant="titleMedium" numberOfLines={2}>
            {item.title}
          </Text>
          
          <Text variant="titleLarge" style={styles.price}>
            {formatPrice(item.price)}
          </Text>
          
          <Text variant="bodyMedium" style={styles.rating}>
            ⭐ {item.rating.toFixed(1)}
          </Text>
          
          <Button
            mode="contained"
            onPress={() => handleAddToCart(item.productId)}
            icon="cart"
            style={styles.addButton}
            compact
          >
            Add to Cart
          </Button>
        </View>
        
        <IconButton
          icon="heart"
          iconColor={Colors.light.error}
          size={24}
          onPress={() => handleRemove(item.productId)}
          style={styles.removeButton}
        />
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  if (!wishlist || wishlist.items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <IconButton
          icon="heart-outline"
          size={80}
          iconColor={Colors.light.textSecondary}
        />
        <Text variant="headlineSmall" style={styles.emptyTitle}>
          No Items in Wishlist
        </Text>
        <Text variant="bodyMedium" style={styles.emptySubtitle}>
          Save items you love
        </Text>
        <Button
          mode="contained"
          onPress={() => router.push('/(main)')}
          style={styles.shopButton}
        >
          Browse Products
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.screenContainer}>
      <FlatList
        data={wishlist.items}
        renderItem={renderItem}
        keyExtractor={(item) => item.productId.toString()}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    marginTop: 16,
    color: Colors.light.text,
  },
  emptySubtitle: {
    marginTop: 8,
    marginBottom: 24,
    color: Colors.light.textSecondary,
  },
  shopButton: {
    paddingHorizontal: 20,
  },
  list: {
    padding: 8,
  },
  card: {
    marginVertical: 8,
    marginHorizontal: 16,
  },
  container: {
    flexDirection: 'row',
    padding: 12,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  details: {
    flex: 1,
    marginLeft: 12,
  },
  price: {
    color: Colors.light.price,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  rating: {
    marginBottom: 8,
  },
  addButton: {
    marginTop: 8,
  },
  removeButton: {
    margin: 0,
  },
});