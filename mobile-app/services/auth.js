
import api from './api';
import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

const API_URL = 'https://djida-tech-store-api.onrender.com/api';

// Register a new user
export const register = async (name, email, password) => {
  const data = await api.post('/auth/register', {
    name,
    email,
    password,
  });

  return data;
};

// Save authentication information
const saveSession = async (data) => {
  await SecureStore.setItemAsync('userToken', data.token);
  await SecureStore.setItemAsync('userInfo', JSON.stringify(data.user));
};

// Login with email and password
export const login = async (email, password) => {
  const data = await api.post('/auth/login', {
    email,
    password,
  });

  await saveSession(data);
  return data;
};

// Login with Google
export const loginWithGoogle = async () => {
  const redirectUri = Linking.createURL('auth');

  const result = await WebBrowser.openAuthSessionAsync(
    `${API_URL}/auth/google/mobile`,
    redirectUri
  );

  if (result.type !== 'success' || !result.url) {
    throw new Error('Google sign-in was cancelled.');
  }

  const { queryParams } = Linking.parse(result.url);

  if (queryParams?.error) {
    throw new Error(String(queryParams.error));
  }

  const code = queryParams?.code;

  if (!code) {
    throw new Error('Google authentication failed. No authorization code received.');
  }

  const data = await api.post('/auth/google/mobile/exchange', {
    code,
  });

  await saveSession(data);
  return data;
};

// Retrieve the saved JWT
export const getToken = async () => {
  return await SecureStore.getItemAsync('userToken');
};

// Logout
export const logout = async () => {
  await SecureStore.deleteItemAsync('userToken');
  await SecureStore.deleteItemAsync('userInfo');
};

// Check whether the saved JWT is still valid
export const isSessionValid = async () => {
  try {
    const token = await getToken();

    if (!token) return false;

    const decoded = jwtDecode(token);
    return decoded.exp * 1000 > Date.now();
  } catch (error) {
    return false;
  }
};

