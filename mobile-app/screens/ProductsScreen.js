
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import api from '../services/api';
import StoreHeader from '../components/StoreHeader';

export default function ProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await api.get('/products');
      setProducts(data.products);
    } catch (err) {
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase().trim();
    const name = (product.name || '').toLowerCase();
    const category = (product.category || '').toLowerCase();

    return name.includes(searchText) || category.includes(searchText);
  });

  const renderProduct = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() =>
        navigation.navigate('ProductDetails', { product: item })
      }
    >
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

      <Text style={styles.name} numberOfLines={2}>
        {item.name}
      </Text>

      <Text style={styles.price}>{item.price} DA</Text>

      <Text style={styles.viewDetails}>View details →</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <StoreHeader navigation={navigation} />

        <View style={styles.intro}>
          <Text style={styles.heading}>Discover Products</Text>
          <Text style={styles.subtitle}>
            Find something you love.
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search products or categories..."
            placeholderTextColor="#A08B7B"
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
          />
        </View>

        {loading ? (
          <View style={styles.messageContainer}>
            <ActivityIndicator size="large" color="#B9674B" />
            <Text style={styles.message}>Loading products...</Text>
          </View>
        ) : error ? (
          <View style={styles.messageContainer}>
            <Text style={styles.error}>{error}</Text>

            <TouchableOpacity style={styles.button} onPress={fetchProducts}>
              <Text style={styles.buttonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredProducts}
            renderItem={renderProduct}
            keyExtractor={(item) => item._id}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            columnWrapperStyle={styles.row}
            ListEmptyComponent={
              <Text style={styles.message}>No products found.</Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F2E9',
  },
  container: {
    flex: 1,
    backgroundColor: '#F7F2E9',
    paddingHorizontal: 16,
    paddingTop: 5,
  },
  intro: {
    marginBottom: 17,
  },
  heading: {
    fontSize: 25,
    fontWeight: '700',
    color: '#704C3B',
  },
  subtitle: {
    color: '#78695F',
    fontSize: 14,
    marginTop: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFCF7',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 30,
    paddingHorizontal: 15,
    marginBottom: 17,
  },
  searchIcon: {
    color: '#985039',
    fontSize: 25,
    marginRight: 9,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14,
    color: '#49372D',
  },
  list: {
    paddingBottom: 25,
  },
  row: {
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 20,
    padding: 10,
    marginBottom: 14,
    shadowColor: '#704C3B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 7,
    elevation: 2,
  },
  imageContainer: {
    backgroundColor: '#FFFCF7',
    borderRadius: 15,
    padding: 5,
    marginBottom: 10,
  },
  image: {
    width: '100%',
    height: 125,
  },
  name: {
    color: '#49372D',
    fontWeight: '600',
    fontSize: 14,
    minHeight: 38,
  },
  price: {
    color: '#B9674B',
    fontWeight: '700',
    fontSize: 16,
    marginTop: 7,
  },
  viewDetails: {
    color: '#985039',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 9,
  },
  messageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    color: '#78695F',
    fontSize: 15,
    marginTop: 15,
    textAlign: 'center',
  },
  error: {
    color: '#B00020',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#B9674B',
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 25,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

