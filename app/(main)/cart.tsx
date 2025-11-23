import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Button, Divider, IconButton, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Colors } from '../../constants/Colors';
import { Cart } from '../../types';
import { getCart, updateCartItemQuantity, removeFromCart, clearCart } from '../../services/firestore';
import { calculateCartTotal, formatPrice } from '../../utils/helpers';
import CartItemComponent from '../../components/CartItem';
import { APP_CONFIG } from '../../constants/config';

export default function CartScreen() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const cartData = await getCart(user.uid);
      setCart(cartData);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleQuantityChange = async (productId: number, quantity: number) => {
    if (!user) return;

    try {
      await updateCartItemQuantity(user.uid, productId, quantity);
      await loadCart();
    } catch (error) {
      Alert.alert('Error', 'Failed to update quantity');
    }
  };

  const handleRemoveItem = async (productId: number) => {
    if (!user) return;

    try {
      await removeFromCart(user.uid, productId);
      await loadCart();
    } catch (error) {
      Alert.alert('Error', 'Failed to remove item');
    }
  };

  const handleClearCart = () => {
    if (!user) return;

    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearCart(user.uid);
              await loadCart();
            } catch (error) {
              Alert.alert('Error', 'Failed to clear cart');
            }
          },
        },
      ]
    );
  };

  const handleCheckout = () => {
    if (!cart || cart.items.length === 0) return;
    router.push('/checkout');
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.emptyContainer}>
          <IconButton
            icon="cart-outline"
            size={80}
            iconColor={Colors.light.textSecondary}
          />
          <Text variant="headlineSmall" style={styles.emptyTitle}>
            Your Cart is Empty
          </Text>
          <Text variant="bodyMedium" style={styles.emptySubtitle}>
            Add items to get started
          </Text>
          <Button
            mode="contained"
            onPress={() => router.push('/(main)')}
            style={styles.shopButton}
          >
            Start Shopping
          </Button>
        </View>
      </ScrollView>
    );
  }

  const totals = calculateCartTotal(cart.items);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text variant="titleLarge">
            Cart ({totals.totalItems} {totals.totalItems === 1 ? 'item' : 'items'})
          </Text>
          <Button mode="text" onPress={handleClearCart} textColor={Colors.light.error}>
            Clear Cart
          </Button>
        </View>

        {/* Cart Items */}
        {cart.items.map((item) => (
          <CartItemComponent
            key={item.productId}
            item={item}
            onQuantityChange={handleQuantityChange}
            onRemove={handleRemoveItem}
          />
        ))}

        {/* Price Summary */}
        <View style={styles.summaryContainer}>
          <Text variant="titleLarge" style={styles.summaryTitle}>
            Price Details
          </Text>
          
          <View style={styles.summaryRow}>
            <Text variant="bodyLarge">Subtotal</Text>
            <Text variant="bodyLarge">{formatPrice(totals.subtotal)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text variant="bodyLarge">Tax</Text>
            <Text variant="bodyLarge">{formatPrice(totals.tax)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text variant="bodyLarge">Delivery</Text>
            <Text variant="bodyLarge" style={totals.delivery === 0 ? styles.freeText : undefined}>
              {totals.delivery === 0 ? 'FREE' : formatPrice(totals.delivery)}
            </Text>
          </View>
          
          {totals.subtotal < APP_CONFIG.freeDeliveryThreshold && (
            <Text variant="bodySmall" style={styles.deliveryHint}>
              Add {formatPrice(APP_CONFIG.freeDeliveryThreshold - totals.subtotal)} more for free delivery
            </Text>
          )}
          
          <Divider style={styles.divider} />
          
          <View style={styles.totalRow}>
            <Text variant="headlineSmall" style={styles.totalLabel}>
              Total
            </Text>
            <Text variant="headlineSmall" style={styles.totalAmount}>
              {formatPrice(totals.total)}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.checkoutContainer}>
        <Button
          mode="contained"
          onPress={handleCheckout}
          icon="cart-arrow-right"
          style={styles.checkoutButton}
        >
          Proceed to Checkout
        </Button>
      </View>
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
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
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
  summaryContainer: {
    backgroundColor: Colors.light.surface,
    padding: 16,
    margin: 16,
    borderRadius: 8,
  },
  summaryTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  deliveryHint: {
    color: Colors.light.info,
    marginTop: 4,
    marginBottom: 12,
  },
  freeText: {
    color: Colors.light.success,
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontWeight: 'bold',
  },
  totalAmount: {
    color: Colors.light.price,
    fontWeight: 'bold',
  },
  checkoutContainer: {
    padding: 16,
    backgroundColor: Colors.light.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  checkoutButton: {
    paddingVertical: 8,
  },
});