
import React, { useState, useCallback } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';

import StoreHeader from '../components/StoreHeader';
import api from '../services/api';

export default function ContactScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [settings, setSettings] = useState(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadProfile = async () => {
        try {
          const savedUser = await SecureStore.getItemAsync('userInfo');

          if (active && savedUser) {
            setUser(JSON.parse(savedUser));
          }

          const data = await api.get('/auth/me', true);

          if (active && data?.user) {
            setUser(data.user);

            await SecureStore.setItemAsync(
              'userInfo',
              JSON.stringify(data.user)
            );
          }
        } catch (error) {
          console.log('Could not refresh customer profile:', error);
        } finally {
          if (active) {
            setProfileLoading(false);
          }
        }
      };

      const loadSettings = async () => {
        try {
          setSettingsLoading(true);
          setLoadError(false);

          const data = await api.get('/store-settings');

          if (active) {
            setSettings(data.settings);
          }
        } catch (error) {
          console.log('Could not load store information:', error);

          if (active) {
            setLoadError(true);
          }
        } finally {
          if (active) {
            setSettingsLoading(false);
          }
        }
      };

      loadProfile();
      loadSettings();

      return () => {
        active = false;
      };
    }, [])
  );

  const openLink = async (url, errorMessage) => {
    if (!url) return;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Error', errorMessage);
    }
  };

  const openEmail = () => {
    if (!settings?.email) return;

    openLink(
      `mailto:${settings.email}`,
      'Could not open your email application.'
    );
  };

  const openPhone = () => {
    if (!settings?.phone) return;

    openLink(
      `tel:${settings.phone}`,
      'Could not open the phone application.'
    );
  };

  const openWhatsApp = () => {
    const number = (settings?.whatsapp || settings?.phone || '')
      .replace(/[^0-9]/g, '');

    if (!number) return;

    openLink(
      `https://wa.me/${number}`,
      'Could not open WhatsApp.'
    );
  };

  const openInstagram = () => {
    if (!settings?.instagram) return;

    const url = settings.instagram.startsWith('http')
      ? settings.instagram
      : `https://instagram.com/${settings.instagram.replace(/^@/, '')}`;

    openLink(url, 'Could not open Instagram.');
  };

  const openFacebook = () => {
    if (!settings?.facebook) return;

    const url = settings.facebook.startsWith('http')
      ? settings.facebook
      : `https://facebook.com/${settings.facebook}`;

    openLink(url, 'Could not open Facebook.');
  };

  // Identify the administrator.
  const isAdmin = user?.role === 'admin';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <StoreHeader navigation={navigation} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>Contact Us</Text>

          <Text style={styles.subtitle}>
            We&apos;d love to hear from you. Get in touch with Djida Tech Store.
          </Text>

          {/* Customer profile — hidden for administrators */}
          {!isAdmin && (
            profileLoading && !user ? (
              <View style={styles.profileLoading}>
                <ActivityIndicator size="small" color="#B9674B" />
                <Text style={styles.loadingText}>
                  Loading your profile...
                </Text>
              </View>
            ) : user ? (
              <View style={styles.profileCard}>
                <Text style={styles.profileHeading}>My Profile</Text>

                <View style={styles.profileRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {user.name?.charAt(0)?.toUpperCase() || '?'}
                    </Text>
                  </View>

                  <View style={styles.profileInfo}>
                    <Text style={styles.customerName}>
                      {user.name || 'Customer'}
                    </Text>

                    <Text style={styles.customerEmail}>
                      {user.email || 'No email available'}
                    </Text>

                    <View style={styles.roleBadge}>
                      <Text style={styles.roleText}>Customer</Text>
                    </View>
                  </View>
                </View>
              </View>
            ) : null
          )}

          {settingsLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#B9674B" />

              <Text style={styles.loadingText}>
                Loading store information...
              </Text>
            </View>
          ) : loadError || !settings ? (
            <View style={styles.contactCard}>
              <Text style={styles.contactTitle}>
                Information unavailable
              </Text>

              <Text style={styles.contactDescription}>
                We couldn&apos;t load the store contact information.
                Please check your internet connection and try again.
              </Text>

              <TouchableOpacity
                style={styles.retryButton}
                onPress={async () => {
                  try {
                    setSettingsLoading(true);
                    setLoadError(false);

                    const data = await api.get('/store-settings');
                    setSettings(data.settings);
                  } catch (error) {
                    console.log('Retry failed:', error);
                    setLoadError(true);
                  } finally {
                    setSettingsLoading(false);
                  }
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.retryButtonText}>Try again</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.contactCard}>
              <Text style={styles.contactTitle}>
                We&apos;re here to help!
              </Text>

              <Text style={styles.contactDescription}>
                Have a question about our products or your shopping
                experience? Feel free to contact Djida Tech Store.
              </Text>

              {settings.email ? (
                <>
                  <View style={styles.contactDivider} />
                  <Text style={styles.contactLabel}>Email</Text>

                  <TouchableOpacity onPress={openEmail}>
                    <Text style={styles.contactValue}>
                      {settings.email}
                    </Text>
                  </TouchableOpacity>

                  <Text style={styles.contactHint}>
                    Tap to send us an email.
                  </Text>
                </>
              ) : null}

              {settings.phone ? (
                <>
                  <View style={styles.contactDivider} />
                  <Text style={styles.contactLabel}>Phone</Text>

                  <TouchableOpacity onPress={openPhone}>
                    <Text style={styles.contactValue}>
                      {settings.phone}
                    </Text>
                  </TouchableOpacity>

                  <Text style={styles.contactHint}>
                    Tap to call us.
                  </Text>
                </>
              ) : null}

              {settings.whatsapp || settings.phone ? (
                <TouchableOpacity
                  style={styles.whatsappButton}
                  onPress={openWhatsApp}
                  activeOpacity={0.8}
                >
                  <Text style={styles.whatsappButtonText}>
                    Contact us on WhatsApp
                  </Text>
                </TouchableOpacity>
              ) : null}

              {settings.address ? (
                <>
                  <View style={styles.contactDivider} />
                  <Text style={styles.contactLabel}>Address</Text>
                  <Text style={styles.contactValue}>
                    {settings.address}
                  </Text>
                </>
              ) : null}

              {settings.openingHours ? (
                <>
                  <View style={styles.contactDivider} />
                  <Text style={styles.contactLabel}>Opening Hours</Text>
                  <Text style={styles.contactValue}>
                    {settings.openingHours}
                  </Text>
                </>
              ) : null}

              {settings.instagram ? (
                <>
                  <View style={styles.contactDivider} />
                  <Text style={styles.contactLabel}>Instagram</Text>

                  <TouchableOpacity onPress={openInstagram}>
                    <Text style={styles.contactValue}>
                      {settings.instagram}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : null}

              {settings.facebook ? (
                <>
                  <View style={styles.contactDivider} />
                  <Text style={styles.contactLabel}>Facebook</Text>

                  <TouchableOpacity onPress={openFacebook}>
                    <Text style={styles.contactValue}>
                      {settings.facebook}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : null}
            </View>
          )}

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
  scrollView: {
    flex: 1,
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
    marginBottom: 18,
    lineHeight: 22,
  },
  profileCard: {
    backgroundColor: '#FFFCF7',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5D9CC',
    padding: 20,
    marginBottom: 18,
  },
  profileHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#704C3B',
    marginBottom: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8D7C5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#704C3B',
  },
  profileInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 4,
  },
  customerEmail: {
    fontSize: 13,
    color: '#78695F',
    marginBottom: 9,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1E7DB',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
  },
  roleText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#704C3B',
  },
  profileLoading: {
    backgroundColor: '#FFFCF7',
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contactCard: {
    backgroundColor: '#FFFCF7',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5D9CC',
    padding: 20,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#704C3B',
    marginBottom: 9,
  },
  contactDescription: {
    fontSize: 14,
    color: '#78695F',
    lineHeight: 23,
  },
  contactDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#E5D9CC',
    marginVertical: 17,
  },
  contactLabel: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '600',
    color: '#8A6854',
    marginBottom: 7,
  },
  contactValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#B9674B',
  },
  contactHint: {
    fontSize: 12,
    color: '#78695F',
    marginTop: 5,
  },
  whatsappButton: {
    backgroundColor: '#647A52',
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 22,
  },
  whatsappButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  retryButton: {
    backgroundColor: '#B9674B',
    paddingVertical: 13,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 18,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    padding: 35,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 13,
    color: '#78695F',
    marginTop: 12,
  },
  footer: {
    fontSize: 12,
    color: '#8A6854',
    textAlign: 'center',
    marginTop: 25,
    lineHeight: 20,
  },
});

