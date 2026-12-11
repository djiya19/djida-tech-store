
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { login, loginWithGoogle } from '../services/auth';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      await login(email.trim(), password);
      navigation.replace('MainTabs');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError('');

      await loginWithGoogle();
      navigation.replace('MainTabs');
    } catch (err) {
      setError(err.message || 'Google login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <Image
            source={require('../assets/djida-logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.subtitle}>Welcome back!</Text>
          <Text style={styles.description}>
            Sign in to discover our products.
          </Text>

          <View style={styles.form}>
            <Text style={styles.formTitle}>Login to your account</Text>

            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#A08B7B"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#A08B7B"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {error ? (
              <Text style={styles.error}>{error}</Text>
            ) : null}

            <TouchableOpacity
              style={[styles.button, loading && styles.disabledButton]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              disabled={loading}
            >
              <Text style={styles.link}>
                Don't have an account?{' '}
                <Text style={styles.linkAccent}>Register</Text>
              </Text>
            </TouchableOpacity>

            <View style={styles.separator}>
              <View style={styles.separatorLine} />
              <Text style={styles.separatorText}>OR</Text>
              <View style={styles.separatorLine} />
            </View>

            {/* Google Login */}
            <TouchableOpacity
              style={[
                styles.googleButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleGoogleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#704C3B" />
              ) : (
                <Text style={styles.googleButtonText}>
                  <Text style={styles.googleLetter}>G</Text>
                  {'  '}Continue with Google
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.guestButton}
              onPress={() =>
                navigation.navigate('MainTabs', {
                  screen: 'Products',
                })
              }
              disabled={loading}
            >
              <Text style={styles.guestButtonText}>
                Continue as guest
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F7F2E9',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 35,
  },
  logo: {
    width: '85%',
    height: 125,
    alignSelf: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 25,
    fontWeight: '700',
    color: '#704C3B',
    textAlign: 'center',
    marginBottom: 7,
  },
  description: {
    fontSize: 15,
    color: '#78695F',
    textAlign: 'center',
    marginBottom: 27,
  },
  form: {
    backgroundColor: '#FFFCF7',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 24,
    padding: 22,
    shadowColor: '#704C3B',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#704C3B',
    marginBottom: 24,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#49372D',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginBottom: 18,
    fontSize: 15,
    color: '#49372D',
  },
  button: {
    backgroundColor: '#B9674B',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 5,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  error: {
    color: '#C0392B',
    textAlign: 'center',
    marginBottom: 12,
    fontSize: 14,
  },
  link: {
    color: '#78695F',
    textAlign: 'center',
    marginTop: 22,
    fontSize: 14,
  },
  linkAccent: {
    color: '#985039',
    fontWeight: '700',
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 23,
    marginBottom: 15,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5D9CC',
  },
  separatorText: {
    color: '#A08B7B',
    fontSize: 12,
    marginHorizontal: 12,
  },
  googleButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
  },
  googleButtonText: {
    color: '#49372D',
    fontSize: 15,
    fontWeight: '600',
  },
  googleLetter: {
    color: '#4285F4',
    fontSize: 18,
    fontWeight: 'bold',
  },
  guestButton: {
    backgroundColor: '#F1E7DB',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 12,
  },
  guestButtonText: {
    color: '#704C3B',
    fontSize: 15,
    fontWeight: '600',
  },
});

