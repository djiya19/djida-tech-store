
import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import StoreHeader from '../components/StoreHeader';

export default function HomeScreen({ navigation }) {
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
          {/* Welcome section */}
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>
              WELCOME TO DJIDA TECH STORE
            </Text>

            <Text style={styles.title}>
              Technology made simple.
            </Text>

            <Text style={styles.description}>
              Discover our collection of technology products
              and find the perfect choice for your everyday needs.
            </Text>

            <Image
              source={require('../assets/home-banner.png')}
              style={styles.heroImage}
              resizeMode="cover"
            />
          </View>

          {/* Benefits */}
          <View style={styles.benefitsSection}>
            <Text style={styles.sectionTitle}>
              Why choose Djida?
            </Text>

            <View style={styles.benefitCard}>
              <Text style={styles.benefitIcon}>✦</Text>
              <View style={styles.benefitInfo}>
                <Text style={styles.benefitTitle}>
                  Quality Products
                </Text>
                <Text style={styles.benefitDescription}>
                  Explore our selection of technology products.
                </Text>
              </View>
            </View>

            <View style={styles.benefitCard}>
              <Text style={styles.benefitIcon}>♡</Text>
              <View style={styles.benefitInfo}>
                <Text style={styles.benefitTitle}>
                  Simple Shopping
                </Text>
                <Text style={styles.benefitDescription}>
                  Find your products and manage your cart easily.
                </Text>
              </View>
            </View>

            <View style={styles.benefitCard}>
              <Text style={styles.benefitIcon}>✓</Text>
              <View style={styles.benefitInfo}>
                <Text style={styles.benefitTitle}>
                  Easy to Use
                </Text>
                <Text style={styles.benefitDescription}>
                  Enjoy a simple and friendly shopping experience.
                </Text>
              </View>
            </View>
          </View>

          {/* Explore button */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('Products')}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>
                Explore Products
              </Text>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>

            <Text style={styles.footer}>
              A little technology, a lot of possibilities.
            </Text>
          </View>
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
    paddingBottom: 25,
  },
  hero: {
    paddingHorizontal: 22,
    paddingTop: 24,
  },
  eyebrow: {
    color: '#985039',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: '#78695F',
    marginBottom: 18,
  },
  heroImage: {
    width: '100%',
    height: 190,
    borderRadius: 22,
    backgroundColor: '#E8D7C5',
  },
  benefitsSection: {
    paddingHorizontal: 20,
    marginTop: 27,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#49372D',
    marginBottom: 16,
  },
  benefitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFCF7',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 18,
    padding: 15,
    marginBottom: 11,
  },
  benefitIcon: {
    fontSize: 25,
    color: '#B9674B',
    marginRight: 15,
  },
  benefitInfo: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#704C3B',
    marginBottom: 4,
  },
  benefitDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: '#78695F',
  },
  bottomSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 18,
  },
  primaryButton: {
    backgroundColor: '#B9674B',
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 19,
    marginLeft: 12,
  },
  footer: {
    textAlign: 'center',
    color: '#8A6854',
    fontSize: 12,
    marginTop: 18,
  },
});

