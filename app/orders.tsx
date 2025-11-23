import { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Text, Card, Button, Chip, ActivityIndicator, IconButton } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { Colors } from '../constants/Colors';
import { Order } from '../types';
import { getUserOrders, updateOrderStatus, cancelOrder } from '../services/firestore';
import { formatPrice, formatDate } from '../utils/helpers';

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const ordersData = await getUserOrders(user.uid);
      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (order: Order) => {
    if (order.status === 'Pending') {
      Alert.alert(
        'Update Status',
        'Mark this order as delivered?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delivered',
            onPress: async () => {
              try {
                await updateOrderStatus(order.orderId, 'Delivered');
                Alert.alert('Success', 'Order delivered successfully!');
                await loadOrders();
              } catch (error) {
                Alert.alert('Error', 'Failed to update status');
              }
            },
          },
        ]
      );
    }
  };

  const handleCancelOrder = (orderId: string) => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelOrder(orderId);
              Alert.alert('Cancelled', 'Order has been cancelled');
              await loadOrders();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to cancel order');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return Colors.light.warning;
      case 'Delivered':
        return Colors.light.success;
      case 'Cancelled':
        return Colors.light.error;
      default:
        return Colors.light.textSecondary;
    }
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <Card style={styles.card}>
      <Card.Content>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View>
            <Text variant="titleMedium" style={styles.orderId}>
              {item.orderId}
            </Text>
            <Text variant="bodySmall" style={styles.orderDate}>
              {formatDate(item.createdAt)}
            </Text>
          </View>
          <Chip
            mode="flat"
            style={{ backgroundColor: getStatusColor(item.status) }}
            textStyle={{ color: '#fff' }}
          >
            {item.status}
          </Chip>
        </View>

        {/* Order Items */}
        <View style={styles.itemsContainer}>
          {item.items.map((product, index) => (
            <Text key={index} variant="bodyMedium" style={styles.itemText}>
              • {product.title} x {product.quantity}
            </Text>
          ))}
        </View>

        {/* Total Amount */}
        <View style={styles.totalContainer}>
          <Text variant="titleMedium">Total Amount:</Text>
          <Text variant="titleLarge" style={styles.totalAmount}>
            {formatPrice(item.total)}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          {item.status === 'Pending' && (
            <>
              <Button
                mode="contained"
                onPress={() => handleStatusChange(item)}
                style={styles.actionButton}
                compact
              >
                Mark Delivered
              </Button>
              <Button
                mode="outlined"
                onPress={() => handleCancelOrder(item.orderId)}
                textColor={Colors.light.error}
                style={styles.actionButton}
                compact
              >
                Cancel Order
              </Button>
            </>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <IconButton
          icon="package-variant-closed"
          size={80}
          iconColor={Colors.light.textSecondary}
        />
        <Text variant="headlineSmall" style={styles.emptyTitle}>
          No Orders Yet
        </Text>
        <Text variant="bodyMedium" style={styles.emptySubtitle}>
          Start shopping to see your orders here
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={(item) => item.orderId}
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
    color: Colors.light.textSecondary,
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderId: {
    fontWeight: 'bold',
  },
  orderDate: {
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  itemsContainer: {
    marginVertical: 12,
  },
  itemText: {
    marginBottom: 4,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  totalAmount: {
    color: Colors.light.price,
    fontWeight: 'bold',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
  },
});