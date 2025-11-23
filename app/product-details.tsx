import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { Text, Button, IconButton, ActivityIndicator, Chip } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Product } from '../types';
import { Colors } from '../constants/Colors';
import { fetchProductById } from '../services/api';
import { formatPrice } from '../utils/helpers';
import { useAuth } from '../contexts/AuthContext';
import { addToCart, addToWishlist, removeFromWishlist, isInWishlist } from '../services/firestore';
import { APP_CONFIG } from '../constants/config';

export default function ProductDetailsScreen() {
  const { productId } = useLocalSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [inWishlist, setInWishlist] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await fetchProductById(Number(productId));
      setProduct(data);
      
      if (user) {
        const wishlistStatus = await isInWishlist(user.uid, Number(productId));
        setInWishlist(wishlistStatus);
      }
    } catch (error) {
      console.error('Error loading product:', error);
      Alert.alert('Error', 'Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user || !product) return;

    setAddingToCart(true);
    try {
      await addToCart(user.uid, product, quantity);
      Alert.alert('Success', `${product.title} added to cart!`, [
        { text: 'Continue Shopping', onPress: () => router.back() },
        { text: 'Go to Cart', onPress: () => router.push('/(main)/cart') },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user || !product) return;

    try {
      if (inWishlist) {
        await removeFromWishlist(user.uid, product.id);
        setInWishlist(false);
        Alert.alert('Removed', 'Removed from wishlist');
      } else {
        await addToWishlist(user.uid, product);
        setInWishlist(true);
        Alert.alert('Added', 'Added to wishlist');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update wishlist');
    }
  };

  const increaseQuantity = () => {
    if (quantity < APP_CONFIG.maxQuantityPerProduct) {
      setQuantity(quantity + 1);
    } else {
      Alert.alert('Maximum Quantity', `You can only add up to ${APP_CONFIG.maxQuantityPerProduct} items`);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centerContainer}>
        <Text>Product not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Product Image */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.thumbnail }} style={styles.image} />
        <IconButton
          icon={inWishlist ? 'heart' : 'heart-outline'}
          iconColor={inWishlist ? Colors.light.error : Colors.light.text}
          size={28}
          style={styles.wishlistButton}
          onPress={handleWishlistToggle}
        />
      </View>

      {/* Product Info */}
      <View style={styles.infoContainer}>
        <Text variant="headlineMedium" style={styles.title}>
          {product.title}
        </Text>

        <View style={styles.ratingContainer}>
          <Chip mode="flat" icon="star">
            {product.rating.toFixed(1)} Rating
          </Chip>
          <Chip mode="outlined">{product.category}</Chip>
        </View>

        <Text variant="displaySmall" style={styles.price}>
          {formatPrice(product.price)}
        </Text>

        {product.discountPercentage > 0 && (
          <Text style={styles.discount}>
            {product.discountPercentage.toFixed(0)}% OFF
          </Text>
        )}

        {/* Description */}
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Description
        </Text>
        <Text variant="bodyLarge" style={styles.description}>
          {product.description}
        </Text>

        {/* Brand */}
        {product.brand && (
          <View style={styles.brandContainer}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Brand
            </Text>
            <Text variant="bodyLarge">{product.brand}</Text>
          </View>
        )}

        {/* Quantity Selector */}
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Quantity
        </Text>
        <View style={styles.quantityContainer}>
          <IconButton
            icon="minus"
            size={24}
            onPress={decreaseQuantity}
            style={styles.quantityButton}
            disabled={quantity <= 1}
          />
          <Text variant="headlineSmall" style={styles.quantity}>
            {quantity}
          </Text>
          <IconButton
            icon="plus"
            size={24}
            onPress={increaseQuantity}
            style={styles.quantityButton}
            disabled={quantity >= APP_CONFIG.maxQuantityPerProduct}
          />
        </View>

        {/* Add to Cart Button */}
        <Button
          mode="contained"
          onPress={handleAddToCart}
          loading={addingToCart}
          disabled={addingToCart}
          icon="cart"
          style={styles.addButton}
        >
          Add to Cart
        </Button>
      </View>
    </ScrollView>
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
  imageContainer: {
    position: 'relative',
    height: 400,
    backgroundColor: Colors.light.surface,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  infoContainer: {
    padding: 20,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  price: {
    color: Colors.light.price,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  discount: {
    color: Colors.light.error,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8,
  },
  description: {
    color: Colors.light.textSecondary,
    lineHeight: 24,
  },
  brandContainer: {
    marginTop: 8,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 24,
  },
  quantityButton: {
    margin: 0,
  },
  quantity: {
    marginHorizontal: 20,
    minWidth: 40,
    textAlign: 'center',
  },
  addButton: {
    paddingVertical: 8,
  },
});