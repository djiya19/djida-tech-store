
import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { logout } from '../services/auth';

export default function StoreHeader({ navigation }) {
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              navigation.getParent()?.replace('Login');
            } catch {
  Alert.alert('Error', 'Unable to log out. Please try again.');
}
          },
        },
      ]
    );
  };

  return (
    <View style={styles.topBar}>
      <Image
        source={require('../assets/djida-logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => navigation.navigate('Cart')}
          activeOpacity={0.8}
        >
          <Text style={styles.cartText}>Cart 🛒</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  logo: {
    width: 125,
    height: 65,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartButton: {
    backgroundColor: '#F1E7DB',
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 13,
  },
  cartText: {
    color: '#704C3B',
    fontSize: 13,
    fontWeight: '700',
  },
  logoutButton: {
    backgroundColor: '#B9674B',
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 13,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
