import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Button, RadioButton, Divider, ActivityIndicator } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { Colors } from '../constants/Colors';
import { getCart, createOrder, clearCart } from '../services/firestore';
import { calculateCartTotal, formatPrice } from '../utils/helpers';
import { Cart } from '../types';

export default function CheckoutScreen() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const { user, userProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    if (!user) return;

    try {
      const cartData = await getCart(user.uid);
      if (!cartData || cartData.items.length === 0) {
        Alert.alert('Empty Cart', 'Your cart is empty', [
          { text: 'OK', onPress: () => router.back() },
        ]);
        return;
      }
      setCart(cartData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user || !userProfile || !cart) return;

    setPlacing(true);
    try {
      const deliveryAddress = {
        name: userProfile.name,
        phone: userProfile.phone,
        address: userProfile.address,
        country: userProfile.country,
      };

      const orderId = await createOrder(user.uid, cart, deliveryAddress, paymentMethod);
      await clearCart(user.uid);

      Alert.alert(
        'Order Placed!',
        `Your order #${orderId} has been placed successfully!`,
        [
          {
            text: 'View Orders',
            onPress: () => {
              router.replace('/orders');
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  if (!cart) {
    return null;
  }

  const totals = calculateCartTotal(cart.items);

  return (
    <ScrollView style={styles.container}>
      {/* Delivery Address */}
      <View style={styles.section}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Delivery Address
        </Text>
        <View style={styles.addressContainer}>
          <Text variant="titleMedium">{userProfile?.name}</Text>
          <Text variant="bodyLarge" style={styles.addressText}>
            {userProfile?.address}
          </Text>
          <Text variant="bodyLarge">{userProfile?.country}</Text>
          <Text variant="bodyLarge">Phone: {userProfile?.phone}</Text>
        </View>
        <Button mode="text" onPress={() => router.push('/edit-profile')}>
          Change Address
        </Button>
      </View>

      <Divider />

      {/* Order Summary */}
      <View style={styles.section}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Order Summary
        </Text>
        {cart.items.map((item) => (
          <View key={item.productId} style={styles.orderItem}>
            <Text variant="bodyLarge" style={styles.itemTitle}>
              {item.title} x {item.quantity}
            </Text>
            <Text variant="bodyLarge" style={styles.itemPrice}>
              {formatPrice(item.price * item.quantity)}
            </Text>
          </View>
        ))}
      </View>

      <Divider />

      {/* Payment Method */}
      <View style={styles.section}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Payment Method
        </Text>
        <RadioButton.Group onValueChange={setPaymentMethod} value={paymentMethod}>
          <View style={styles.paymentOption}>
            <RadioButton value="cod" />
            <View style={styles.paymentDetails}>
              <Text variant="titleMedium">Cash on Delivery</Text>
              <Text variant="bodyMedium" style={styles.paymentDescription}>
                Pay when you receive your order
              </Text>
            </View>
          </View>
          
          <View style={styles.paymentOption}>
            <RadioButton value="upi" />
            <View style={styles.paymentDetails}>
              <Text variant="titleMedium">UPI</Text>
              <Text variant="bodyMedium" style={styles.paymentDescription}>
                PhonePe, Google Pay, Paytm (Display only)
              </Text>
            </View>
          </View>
          
          <View style={styles.paymentOption}>
            <RadioButton value="card" />
            <View style={styles.paymentDetails}>
              <Text variant="titleMedium">Credit/Debit Card</Text>
              <Text variant="bodyMedium" style={styles.paymentDescription}>
                Visa, Mastercard, Rupay (Display only)
              </Text>
            </View>
          </View>
        </RadioButton.Group>
      </View>

      <Divider />

      {/* Price Summary */}
      <View style={styles.section}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Price Details
        </Text>
        
        <View style={styles.priceRow}>
          <Text variant="bodyLarge">Subtotal ({totals.totalItems} items)</Text>
          <Text variant="bodyLarge">{formatPrice(totals.subtotal)}</Text>
        </View>
        
        <View style={styles.priceRow}>
          <Text variant="bodyLarge">Delivery Charges</Text>
          <Text variant="bodyLarge" style={totals.delivery === 0 ? styles.freeText : undefined}>
            {totals.delivery === 0 ? 'FREE' : formatPrice(totals.delivery)}
          </Text>
        </View>
        
        <View style={styles.priceRow}>
          <Text variant="bodyLarge">Tax</Text>
          <Text variant="bodyLarge">{formatPrice(totals.tax)}</Text>
        </View>
        
        <Divider style={styles.divider} />
        
        <View style={styles.totalRow}>
          <Text variant="headlineSmall" style={styles.totalLabel}>
            Total Amount
          </Text>
          <Text variant="headlineSmall" style={styles.totalAmount}>
            {formatPrice(totals.total)}
          </Text>
        </View>
      </View>

      {/* Place Order Button */}
      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handlePlaceOrder}
          loading={placing}
          disabled={placing}
          icon="check"
          style={styles.placeOrderButton}
        >
          Place Order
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
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  addressContainer: {
    backgroundColor: Colors.light.surface,
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  addressText: {
    marginTop: 4,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  itemTitle: {
    flex: 1,
  },
  itemPrice: {
    fontWeight: '600',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentDetails: {
    flex: 1,
    marginLeft: 8,
  },
  paymentDescription: {
    color: Colors.light.textSecondary,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  },
  totalLabel: {
    fontWeight: 'bold',
  },
  totalAmount: {
    color: Colors.light.price,
    fontWeight: 'bold',
  },
  buttonContainer: {
    padding: 16,
  },
  placeOrderButton: {
    paddingVertical: 8,
  },
});