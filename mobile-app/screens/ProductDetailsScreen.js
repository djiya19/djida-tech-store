
import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useCart } from '../contexts/CartContext';

export default function ProductDetailsScreen({ route, navigation }) {
  const { product } = route.params;
  const { addToCart } = useCart();

  const imageUrl = product.imageUrl?.startsWith('http')
  ? product.imageUrl
  : `https://djiya19.github.io/djida-tech-store${product.imageUrl || ''}`;
  const handleAddToCart = () => {
    const added = addToCart(product);

    if (added) {
      navigation.navigate('Cart');
    } else {
      Alert.alert(
        'Stock limit reached',
        'Sorry, no more units of this product are available.'
      );
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Product image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      {/* Product information */}
      <View style={styles.details}>
        <Text style={styles.category}>
          {product.category || 'PRODUCT'}
        </Text>

        <Text style={styles.name}>{product.name}</Text>

        <Text style={styles.price}>{product.price} DA</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Description</Text>

        <Text style={styles.description}>
          {product.description || 'No description available.'}
        </Text>

        <View style={styles.stockContainer}>
          <View style={styles.stockDot} />
          <Text style={styles.stock}>
            {product.stock > 0
              ? `${product.stock} units available`
              : 'Out of stock'}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.button,
            product.stock <= 0 && styles.disabledButton,
          ]}
          onPress={handleAddToCart}
          disabled={product.stock <= 0}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F2E9',
  },
  content: {
    paddingBottom: 30,
  },
  imageContainer: {
    width: '100%',
    height: 310,
    backgroundColor: '#FFFCF7',
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  details: {
    backgroundColor: '#FFFCF7',
    margin: 16,
    marginTop: 18,
    padding: 22,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5D9CC',
  },
  category: {
    color: '#985039',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 12,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#B9674B',
    marginBottom: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5D9CC',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#704C3B',
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    color: '#78695F',
    lineHeight: 24,
    marginBottom: 22,
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1E7DB',
    padding: 12,
    borderRadius: 12,
    marginBottom: 22,
  },
  stockDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#647A52',
    marginRight: 9,
  },
  stock: {
    fontSize: 14,
    color: '#704C3B',
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#B9674B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#A99A8D',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

