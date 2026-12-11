
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { useFocusEffect } from '@react-navigation/native';

import StoreHeader from '../components/StoreHeader';
import { logout } from '../services/auth';
import api from '../services/api';

export default function AccountScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Refresh account information whenever this screen is opened
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadUser = async () => {
        try {
          setLoading(true);

          const data = await api.get('/auth/me', true);

          if (isActive && data.user) {
            setUser(data.user);

            await SecureStore.setItemAsync(
              'userInfo',
              JSON.stringify(data.user)
            );
          }
        } catch (error) {
          console.log('Could not refresh account information:', error);

          try {
            const savedUser = await SecureStore.getItemAsync('userInfo');

            if (isActive && savedUser) {
              setUser(JSON.parse(savedUser));
            }
          } catch (storageError) {
            console.log('Could not load saved account:', storageError);
          }
        } finally {
          if (isActive) {
            setLoading(false);
          }
        }
      };

      loadUser();

      return () => {
        isActive = false;
      };
    }, [])
  );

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
            } catch (error) {
              Alert.alert('Error', 'Unable to log out. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ActivityIndicator size="large" color="#B9674B" />
      </SafeAreaView>
    );
  }

  const isAdmin = user?.role === 'admin';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <StoreHeader navigation={navigation} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>My Account</Text>

          <Text style={styles.subtitle}>
            Manage your personal account information.
          </Text>

          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name ? user.name.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>

            <Text style={styles.customerName}>
              {user?.name || 'Guest Customer'}
            </Text>

            <Text style={styles.customerEmail}>
              {user?.email || 'No email available'}
            </Text>

            <View style={[
              styles.roleBadge,
              isAdmin && styles.adminBadge
            ]}>
              <Text style={[
                styles.roleText,
                isAdmin && styles.adminRoleText
              ]}>
                {isAdmin ? 'Administrator' : 'Customer'}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionHeading}>Account Options</Text>

          <TouchableOpacity
            style={styles.optionCard}
            onPress={() => navigation.navigate('Contact')}
            activeOpacity={0.8}
          >
            <Text style={styles.optionIcon}>✉</Text>

            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Contact Us</Text>
              <Text style={styles.optionDescription}>
                Find our email, phone number and WhatsApp.
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionCard}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Text style={styles.logoutIcon}>↪</Text>

            <View style={styles.optionContent}>
              <Text style={styles.logoutTitle}>Logout</Text>
              <Text style={styles.optionDescription}>
                Sign out of your account.
              </Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <Text style={styles.footer}>
            A little technology, a lot of possibilities.
          </Text>
        </ScrollView>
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
  },
  headerContainer: {
    backgroundColor: '#FFFCF7',
    paddingHorizontal: 16,
    paddingTop: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#E5D9CC',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#78695F',
    marginBottom: 22,
  },
  profileCard: {
    backgroundColor: '#FFFCF7',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5D9CC',
    padding: 24,
    alignItems: 'center',
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 40,
    backgroundColor: '#E8D7C5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#704C3B',
  },
  customerName: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 5,
  },
  customerEmail: {
    fontSize: 14,
    color: '#78695F',
    marginBottom: 14,
  },
  roleBadge: {
    backgroundColor: '#F1E7DB',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
  },
  adminBadge: {
    backgroundColor: '#E8D7C5',
  },
  roleText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#704C3B',
  },
  adminRoleText: {
    color: '#985039',
  },
  sectionHeading: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#49372D',
    marginTop: 28,
    marginBottom: 14,
  },
  optionCard: {
    backgroundColor: '#FFFCF7',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5D9CC',
    padding: 17,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    fontSize: 25,
    color: '#B9674B',
    marginRight: 15,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 12,
    color: '#78695F',
  },
  arrow: {
    fontSize: 27,
    color: '#8A6854',
  },
  logoutIcon: {
    fontSize: 27,
    color: '#B9674B',
    marginRight: 15,
  },
  logoutTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#B9674B',
    marginBottom: 4,
  },
  footer: {
    fontSize: 12,
    color: '#8A6854',
    textAlign: 'center',
    marginTop: 25,
  },
});

