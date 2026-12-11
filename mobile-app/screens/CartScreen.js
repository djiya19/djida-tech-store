
import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';

import { useCart } from '../contexts/CartContext';

export default function CartScreen({ navigation }) {
  const {
    cartItems,
    totalPrice,
    addToCart,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{
            uri: item.imageUrl?.startsWith('http')
  ? item.imageUrl
  : `https://djiya19.github.io/djida-tech-store${item.imageUrl || ''}`,
          }}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>

        <Text style={styles.price}>{item.price} DA</Text>

        <View style={styles.quantityRow}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => decreaseQuantity(item._id)}
          >
            <Text style={styles.quantityButtonText}>−</Text>
          </TouchableOpacity>

          <Text style={styles.quantity}>{item.quantity}</Text>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => {
              const added = addToCart(item);

              if (!added) {
                Alert.alert(
                  'Stock limit reached',
                  `You cannot add more than ${item.stock} units of this product.`
                );
              }
            }}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => removeFromCart(item._id)}
          activeOpacity={0.7}
        >
          <Text style={styles.remove}>Remove product</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Shopping Cart</Text>
      <Text style={styles.subtitle}>
        Review the products you have selected.
      </Text>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.empty}>
            Discover our products and find something you love.
          </Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            renderItem={renderItem}
            keyExtractor={(item) => item._id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          />

          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalPrice}>
              {totalPrice.toLocaleString('fr-FR')} DA
            </Text>
          </View>
        </>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('MainTabs', { screen: 'Products' })}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Continue Shopping</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F2E9',
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 18,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#78695F',
    marginBottom: 22,
  },
  list: {
    paddingBottom: 10,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFCF7',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 14,
  },
  imageContainer: {
    width: 100,
    height: 105,
    backgroundColor: '#F1E7DB',
    borderRadius: 14,
    padding: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    marginLeft: 14,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 5,
  },
  price: {
    color: '#B9674B',
    fontSize: 15,
    fontWeight: 'bold',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  quantityButton: {
    backgroundColor: '#F1E7DB',
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#704C3B',
  },
  quantity: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#49372D',
    marginHorizontal: 15,
  },
  remove: {
    color: '#985039',
    marginTop: 10,
    fontSize: 13,
    fontWeight: '600',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E5D9CC',
    paddingTop: 18,
    marginTop: 5,
    marginBottom: 5,
  },
  totalLabel: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#49372D',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#B9674B',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#704C3B',
    marginBottom: 10,
  },
  empty: {
    fontSize: 15,
    color: '#78695F',
    textAlign: 'center',
    lineHeight: 23,
  },
  button: {
    backgroundColor: '#B9674B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

