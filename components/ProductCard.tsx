import { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Card, Text, Chip, IconButton } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { Product } from '../types';
import { Colors } from '../constants/Colors';
import { formatPrice } from '../utils/helpers';
import { useAuth } from '../contexts/AuthContext';
import { addToWishlist, removeFromWishlist, isInWishlist } from '../services/firestore';

interface ProductCardProps {
  product: Product;
  onWishlistChange?: () => void;
}

export default function ProductCard({ product, onWishlistChange }: ProductCardProps) {
  const [inWishlist, setInWishlist] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    checkWishlistStatus();
  }, [product.id]);

  const checkWishlistStatus = async () => {
    if (!user) return;
    try {
      const status = await isInWishlist(user.uid, product.id);
      setInWishlist(status);
    } catch (error) {
      console.error('Error checking wishlist:', error);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      if (inWishlist) {
        await removeFromWishlist(user.uid, product.id);
        setInWishlist(false);
      } else {
        await addToWishlist(user.uid, product);
        setInWishlist(true);
      }
      onWishlistChange?.();
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePress = () => {
    router.push({
      pathname: '/product-details',
      params: { productId: product.id.toString() },
    });
  };

  return (
    <Card style={styles.card} onPress={handlePress}>
      <View style={styles.imageContainer}>
        <Card.Cover source={{ uri: product.thumbnail }} style={styles.image} />
        <IconButton
          icon={inWishlist ? 'heart' : 'heart-outline'}
          iconColor={inWishlist ? Colors.light.error : Colors.light.text}
          size={24}
          style={styles.wishlistButton}
          onPress={handleWishlistToggle}
          disabled={loading}
        />
      </View>
      
      <Card.Content style={styles.content}>
        <Text variant="titleMedium" numberOfLines={2} style={styles.title}>
          {product.title}
        </Text>
        
        <View style={styles.priceContainer}>
          <Text variant="headlineSmall" style={styles.price}>
            {formatPrice(product.price)}
          </Text>
          <Chip mode="flat" compact>
            ⭐ {product.rating.toFixed(1)}
          </Chip>
        </View>
        
        <Chip mode="outlined" compact style={styles.categoryChip}>
          {product.category}
        </Chip>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 8,
    maxWidth: '46%',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    height: 150,
  },
  wishlistButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  content: {
    paddingTop: 12,
  },
  title: {
    marginBottom: 8,
    height: 40,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    color: Colors.light.price,
    fontWeight: 'bold',
  },
  categoryChip: {
    marginTop: 4,
  },
});