import { View, StyleSheet, Image, Alert } from 'react-native';
import { Card, Text, IconButton } from 'react-native-paper';
import { CartItem as CartItemType } from '../types';
import { Colors } from '../constants/Colors';
import { formatPrice } from '../utils/helpers';
import { APP_CONFIG } from '../constants/config';

interface CartItemProps {
  item: CartItemType;
  onQuantityChange: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

export default function CartItemComponent({ item, onQuantityChange, onRemove }: CartItemProps) {
  const handleIncrease = () => {
    if (item.quantity >= APP_CONFIG.maxQuantityPerProduct) {
      Alert.alert('Maximum Quantity', `You can only add up to ${APP_CONFIG.maxQuantityPerProduct} items`);
      return;
    }
    onQuantityChange(item.productId, item.quantity + 1);
  };

  const handleDecrease = () => {
    if (item.quantity <= 1) {
      Alert.alert(
        'Remove Item',
        'Do you want to remove this item from cart?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', onPress: () => onRemove(item.productId), style: 'destructive' },
        ]
      );
      return;
    }
    onQuantityChange(item.productId, item.quantity - 1);
  };

  const handleRemove = () => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', onPress: () => onRemove(item.productId), style: 'destructive' },
      ]
    );
  };

  const itemTotal = item.price * item.quantity;

  return (
    <Card style={styles.card}>
      <View style={styles.container}>
        <Image source={{ uri: item.image }} style={styles.image} />
        
        <View style={styles.details}>
          <Text variant="titleMedium" numberOfLines={2} style={styles.title}>
            {item.title}
          </Text>
          
          <Text variant="titleLarge" style={styles.price}>
            {formatPrice(item.price)}
          </Text>
          
          <View style={styles.controls}>
            <View style={styles.quantityContainer}>
              <IconButton
                icon="minus"
                size={20}
                onPress={handleDecrease}
                style={styles.quantityButton}
              />
              <Text variant="titleMedium" style={styles.quantity}>
                {item.quantity}
              </Text>
              <IconButton
                icon="plus"
                size={20}
                onPress={handleIncrease}
                style={styles.quantityButton}
              />
            </View>
            
            <Text variant="titleLarge" style={styles.itemTotal}>
              {formatPrice(itemTotal)}
            </Text>
          </View>
        </View>
        
        <IconButton
          icon="delete"
          iconColor={Colors.light.error}
          size={24}
          onPress={handleRemove}
          style={styles.deleteButton}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
    marginHorizontal: 16,
  },
  container: {
    flexDirection: 'row',
    padding: 12,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  details: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    marginBottom: 4,
  },
  price: {
    color: Colors.light.textSecondary,
    marginBottom: 8,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderRadius: 8,
  },
  quantityButton: {
    margin: 0,
  },
  quantity: {
    marginHorizontal: 12,
    minWidth: 30,
    textAlign: 'center',
  },
  itemTotal: {
    color: Colors.light.price,
    fontWeight: 'bold',
  },
  deleteButton: {
    margin: 0,
  },
});