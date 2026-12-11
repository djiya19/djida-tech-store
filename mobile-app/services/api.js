
import * as SecureStore from 'expo-secure-store';

const API_URL = 'https://djida-tech-store-api.onrender.com/api';

// Get authentication headers when needed
const getHeaders = async (requiresAuth = false) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (requiresAuth) {
    const token = await SecureStore.getItemAsync('userToken');

    if (!token) {
      throw new Error('You must log in first.');
    }

    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

// Handle API responses
const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }

  return data;
};

const api = {
  // GET request
  get: async (endpoint, requiresAuth = false) => {
    const headers = await getHeaders(requiresAuth);

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'GET',
      headers,
    });

    return await handleResponse(response);
  },

  // POST request
  post: async (endpoint, body, requiresAuth = false) => {
    const headers = await getHeaders(requiresAuth);

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    return await handleResponse(response);
  },

  // PUT request
  put: async (endpoint, body, requiresAuth = false) => {
    const headers = await getHeaders(requiresAuth);

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body),
    });

    return await handleResponse(response);
  },

  // DELETE request
  delete: async (endpoint, requiresAuth = false) => {
    const headers = await getHeaders(requiresAuth);

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers,
    });

    return await handleResponse(response);
  },
};

export default api;

