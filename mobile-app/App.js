
import React, { useEffect, useState, useCallback } from 'react';

import {
  ActivityIndicator,
  View,
} from 'react-native';

import {
  House,
  ShoppingBag,
  MessageCircle,
  Settings,
} from 'lucide-react-native';

import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import {
  NavigationContainer,
  useFocusEffect,
} from '@react-navigation/native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { StatusBar } from 'expo-status-bar';

import { CartProvider } from './contexts/CartContext';

import { isSessionValid } from './services/auth';
import api from './services/api';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import ProductsScreen from './screens/ProductsScreen';
import ContactScreen from './screens/ContactScreen';
import AdminScreen from './screens/AdminScreen';
import ProductDetailsScreen from './screens/ProductDetailsScreen';
import CartScreen from './screens/CartScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Main bottom navigation
function MainTabs() {
  const insets = useSafeAreaInsets();

  const [isAdmin, setIsAdmin] = useState(false);
  const [roleLoaded, setRoleLoaded] = useState(false);

  // Refresh user role whenever MainTabs receives focus
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadUserRole = async () => {
        setRoleLoaded(false);

        try {
          const data = await api.get('/auth/me', true);

          const role = String(data?.user?.role || '')
            .trim()
            .toLowerCase();

          console.log('Authenticated user:', data?.user?.email);
          console.log('Authenticated user role:', role);

          if (active) {
            setIsAdmin(role === 'admin');
          }
        } catch (error) {
          console.log('Role verification failed:', error.message);

          if (active) {
            setIsAdmin(false);
          }
        } finally {
          if (active) {
            setRoleLoaded(true);
          }
        }
      };

      loadUserRole();

      return () => {
        active = false;
      };
    }, [])
  );

  if (!roleLoaded) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#F7F2E9',
        }}
      >
        <ActivityIndicator size="large" color="#B9674B" />
      </View>
    );
  }

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: '#B9674B',
        tabBarInactiveTintColor: '#8A6854',

        tabBarStyle: {
          backgroundColor: '#FFFCF7',
          borderTopColor: '#E5D9CC',
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 6,
          paddingTop: 6,
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },

        tabBarIcon: ({ focused }) => {
          const color = focused ? '#B9674B' : '#8A6854';

          const icons = {
            Home: House,
            Products: ShoppingBag,
            Contact: MessageCircle,
            Admin: Settings,
          };

          const Icon = icons[route.name];

          return (
            <Icon
              size={23}
              color={color}
              strokeWidth={2}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Products" component={ProductsScreen} />
      <Tab.Screen name="Contact" component={ContactScreen} />

      {isAdmin && (
        <Tab.Screen
          name="Admin"
          component={AdminScreen}
        />
      )}
    </Tab.Navigator>
  );
}

// Main application
export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const valid = await isSessionValid();
        setInitialRoute(valid ? 'MainTabs' : 'Login');
      } catch (error) {
        console.log('Session check failed:', error);
        setInitialRoute('Login');
      }
    };

    checkSession();
  }, []);

  if (initialRoute === null) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#F7F2E9',
        }}
      >
        <ActivityIndicator size="large" color="#B9674B" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <CartProvider>
        <NavigationContainer>
          <StatusBar style="dark" />

          <Stack.Navigator
            initialRouteName={initialRoute}
            screenOptions={{
              headerStyle: { backgroundColor: '#F5EBDD' },
              headerTintColor: '#684936',
              headerTitleStyle: { fontWeight: 'bold' },
              contentStyle: { backgroundColor: '#F7F2E9' },
            }}
          >
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: 'Create Account' }}
            />

            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
              options={{ headerShown: false }}
            />

            <Stack.Screen
              name="Contact"
              component={ContactScreen}
              options={{ title: 'Contact Us' }}
            />

            <Stack.Screen
              name="ProductDetails"
              component={ProductDetailsScreen}
              options={{ title: 'Product Details' }}
            />

            <Stack.Screen
              name="Cart"
              component={CartScreen}
              options={{ title: 'My Cart' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </CartProvider>
    </SafeAreaProvider>
  );
}

