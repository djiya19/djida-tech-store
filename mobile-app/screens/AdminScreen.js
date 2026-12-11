
import React, { useEffect, useState, useCallback } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';

import api from '../services/api';
import StoreHeader from '../components/StoreHeader';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  imageUrl: '',
  stock: '0',
};

const EMPTY_SETTINGS = {
  email: '',
  phone: '',
  whatsapp: '',
  address: '',
  instagram: '',
  facebook: '',
  openingHours: '',
};

const IMAGE_BASE_URL = 'https://djiya19.github.io/djida-tech-store';

export default function AdminScreen({ navigation }) {
  // Products
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Product form
  const [formVisible, setFormVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Store information form
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [settingsForm, setSettingsForm] = useState(EMPTY_SETTINGS);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsSaving, setSettingsSaving] = useState(false);

  // Administrator profile
  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const data = await api.get('/products');
      setProducts(data.products || []);
    } catch (error) {
      Alert.alert(
        'Error',
        error.message || 'Unable to load products.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  let active = true;

  const loadInitialProducts = async () => {
    try {
      const data = await api.get('/products');

      if (active) {
        setProducts(data.products || []);
      }
    } catch (error) {
      if (active) {
        Alert.alert(
          'Error',
          error.message || 'Unable to load products.'
        );
      }
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  loadInitialProducts();

  return () => {
    active = false;
  };
}, []);
  // ==========================================
  // LOAD PROFILE AND STORE SETTINGS
  // ==========================================

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadProfile = async () => {
        try {
          setProfileLoading(true);

          const data = await api.get('/auth/me', true);

          if (active && data.user) {
            setUser(data.user);

            await SecureStore.setItemAsync(
              'userInfo',
              JSON.stringify(data.user)
            );
          }
        } catch (error) {
          console.log(
            'Could not refresh administrator profile:',
            error
          );

          try {
            const savedUser =
              await SecureStore.getItemAsync('userInfo');

            if (active && savedUser) {
              setUser(JSON.parse(savedUser));
            }
          } catch (storageError) {
            console.log(
              'Could not load saved profile:',
              storageError
            );
          }
        } finally {
          if (active) {
            setProfileLoading(false);
          }
        }
      };

      const loadStoreSettings = async () => {
        try {
          setSettingsLoading(true);

          const data = await api.get('/store-settings');

          if (active && data.settings) {
            setSettingsForm({
              email: data.settings.email || '',
              phone: data.settings.phone || '',
              whatsapp: data.settings.whatsapp || '',
              address: data.settings.address || '',
              instagram: data.settings.instagram || '',
              facebook: data.settings.facebook || '',
              openingHours: data.settings.openingHours || '',
            });
          }
        } catch (error) {
          console.log(
            'Could not load store settings:',
            error
          );

          if (active) {
            Alert.alert(
              'Error',
              'Unable to load store information.'
            );
          }
        } finally {
          if (active) {
            setSettingsLoading(false);
          }
        }
      };

      loadProfile();
      loadStoreSettings();

      return () => {
        active = false;
      };
    }, [])
  );

  // ==========================================
  // PRODUCT FORM FUNCTIONS
  // ==========================================

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormVisible(true);
    setSettingsVisible(false);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      category: product.category || '',
      imageUrl: product.imageUrl || '',
      stock: String(product.stock ?? 0),
    });

    setFormVisible(true);
    setSettingsVisible(false);
  };

  const closeForm = () => {
    setFormVisible(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  // ==========================================
  // SAVE PRODUCT
  // ==========================================

  const saveProduct = async () => {
    const name = form.name.trim();
    const description = form.description.trim();
    const category = form.category.trim();
    const imageUrl = form.imageUrl.trim();

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!name || !description || !category || !imageUrl) {
      Alert.alert(
        'Missing information',
        'Please complete all product fields.'
      );
      return;
    }

    if (
      form.price.trim() === '' ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      Alert.alert(
        'Invalid price',
        'Enter a valid price greater than or equal to zero.'
      );
      return;
    }

    if (
      form.stock.trim() === '' ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      Alert.alert(
        'Invalid stock',
        'Stock must be a whole number greater than or equal to zero.'
      );
      return;
    }

    const productData = {
      name,
      description,
      price,
      category,
      imageUrl,
      stock,
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(
          `/products/${editingId}`,
          productData,
          true
        );

        Alert.alert(
          'Success',
          'Product updated successfully.'
        );
      } else {
        await api.post(
          '/products',
          productData,
          true
        );

        Alert.alert(
          'Success',
          'Product added successfully.'
        );
      }

      closeForm();
      await fetchProducts();
    } catch (error) {
      Alert.alert(
        'Error',
        error.message || 'Unable to save product.'
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  const deleteProduct = (product) => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(
                `/products/${product._id}`,
                true
              );

              Alert.alert(
                'Success',
                'Product deleted successfully.'
              );

              await fetchProducts();
            } catch (error) {
              Alert.alert(
                'Error',
                error.message || 'Unable to delete product.'
              );
            }
          },
        },
      ]
    );
  };

  // ==========================================
  // STORE SETTINGS FUNCTIONS
  // ==========================================

  const updateSettingsField = (field, value) => {
    setSettingsForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openSettingsForm = () => {
    setSettingsVisible(true);
    setFormVisible(false);
  };

  const closeSettingsForm = () => {
    setSettingsVisible(false);
  };

  const saveStoreSettings = async () => {
    const payload = {
      email: settingsForm.email.trim(),
      phone: settingsForm.phone.trim(),
      whatsapp: settingsForm.whatsapp.trim(),
      address: settingsForm.address.trim(),
      instagram: settingsForm.instagram.trim(),
      facebook: settingsForm.facebook.trim(),
      openingHours: settingsForm.openingHours.trim(),
    };

    if (
      payload.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)
    ) {
      Alert.alert(
        'Invalid email',
        'Please enter a valid store email address.'
      );
      return;
    }

    try {
      setSettingsSaving(true);

      const data = await api.put(
        '/store-settings',
        payload,
        true
      );

      if (data.settings) {
        setSettingsForm({
          email: data.settings.email || '',
          phone: data.settings.phone || '',
          whatsapp: data.settings.whatsapp || '',
          address: data.settings.address || '',
          instagram: data.settings.instagram || '',
          facebook: data.settings.facebook || '',
          openingHours: data.settings.openingHours || '',
        });
      }

      Alert.alert(
        'Success',
        'Store information updated successfully.'
      );

      setSettingsVisible(false);
    } catch (error) {
      Alert.alert(
        'Error',
        error.message || 'Unable to update store information.'
      );
    } finally {
      setSettingsSaving(false);
    }
  };

  // ==========================================
  // DISPLAY PRODUCTS
  // ==========================================

  const renderProduct = ({ item }) => {
    const imageUri = item.imageUrl?.startsWith('http')
      ? item.imageUrl
      : `${IMAGE_BASE_URL}${item.imageUrl || ''}`;

    return (
      <View style={styles.productCard}>
        <Image
          source={{ uri: imageUri }}
          style={styles.productImage}
          resizeMode="contain"
        />

        <View style={styles.productInfo}>
          <Text
            style={styles.productName}
            numberOfLines={2}
          >
            {item.name}
          </Text>

          <Text style={styles.productCategory}>
            {item.category}
          </Text>

          <Text style={styles.productPrice}>
            {item.price} DA
          </Text>

          <Text style={styles.stockText}>
            Stock: {item.stock}
          </Text>

          <View style={styles.productActions}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => openEditForm(item)}
            >
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deleteProduct(item)}
            >
              <Text style={styles.actionText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ==========================================
  // PRODUCT FORM FIELD
  // ==========================================

  const renderField = (
    label,
    field,
    placeholder,
    options = {}
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label}
      </Text>

      <TextInput
        style={[
          styles.input,
          options.multiline && styles.multilineInput,
        ]}
        value={form[field]}
        onChangeText={(value) =>
          updateField(field, value)
        }
        placeholder={placeholder}
        placeholderTextColor="#A08B7B"
        keyboardType={options.keyboardType || 'default'}
        autoCapitalize={
          options.autoCapitalize || 'sentences'
        }
        multiline={options.multiline || false}
        textAlignVertical={
          options.multiline ? 'top' : 'center'
        }
      />
    </View>
  );

  // ==========================================
  // STORE SETTINGS FORM FIELD
  // ==========================================

  const renderSettingsField = (
    label,
    field,
    placeholder,
    options = {}
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label}
      </Text>

      <TextInput
        style={[
          styles.input,
          options.multiline && styles.multilineInput,
        ]}
        value={settingsForm[field]}
        onChangeText={(value) =>
          updateSettingsField(field, value)
        }
        placeholder={placeholder}
        placeholderTextColor="#A08B7B"
        keyboardType={options.keyboardType || 'default'}
        autoCapitalize={
          options.autoCapitalize || 'sentences'
        }
        multiline={options.multiline || false}
        textAlignVertical={
          options.multiline ? 'top' : 'center'
        }
      />
    </View>
  );

  // ==========================================
  // MAIN SCREEN
  // ==========================================

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >
      <View style={styles.container}>

        {/* Store header */}
        <View style={styles.headerContainer}>
          <StoreHeader navigation={navigation} />
        </View>

        {/* Dashboard heading */}
        <View style={styles.intro}>
          <Text style={styles.heading}>
            Admin Dashboard
          </Text>

          <Text style={styles.subtitle}>
            Manage your store products and information.
          </Text>
        </View>

        {/* Administrator profile */}
        <View style={styles.profileCard}>
          {profileLoading ? (
            <ActivityIndicator
              size="small"
              color="#B9674B"
            />
          ) : user ? (
            <View style={styles.profileContent}>
              <View style={styles.profileAvatar}>
                <Text style={styles.profileAvatarText}>
                  {(user.name || 'A')
                    .charAt(0)
                    .toUpperCase()}
                </Text>
              </View>

              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>
                  {user.name || 'Administrator'}
                </Text>

                <Text style={styles.profileEmail}>
                  {user.email || 'Email unavailable'}
                </Text>

                <Text style={styles.profileRole}>
                  {user.role === 'admin'
                    ? 'Administrator'
                    : 'Customer'}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={styles.profileEmail}>
              Administrator profile unavailable.
            </Text>
          )}
        </View>

        {/* ================================== */}
        {/* DASHBOARD */}
        {/* ================================== */}

        {!formVisible && !settingsVisible ? (
          <>
            <View style={styles.summaryRow}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryNumber}>
                  {products.length}
                </Text>

                <Text style={styles.summaryLabel}>
                  Total Products
                </Text>
              </View>

              <TouchableOpacity
                style={styles.addButton}
                onPress={openAddForm}
                activeOpacity={0.8}
              >
                <Text style={styles.addButtonText}>
                  + Add Product
                </Text>
              </TouchableOpacity>
            </View>

            {/* Store information editor button */}
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={openSettingsForm}
              activeOpacity={0.8}
            >
              <Text style={styles.settingsButtonText}>
                Edit Store Information
              </Text>
            </TouchableOpacity>

            {/* Product list */}
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color="#B9674B"
                />

                <Text style={styles.loadingText}>
                  Loading products...
                </Text>
              </View>
            ) : (
              <FlatList
                data={products}
                renderItem={renderProduct}
                keyExtractor={(item) => item._id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>
                    No products available yet.
                  </Text>
                }
                refreshing={loading}
                onRefresh={fetchProducts}
              />
            )}
          </>
        ) : formVisible ? (

          /* ================================== */
          /* PRODUCT FORM */
          /* ================================== */

          <KeyboardAvoidingView
            style={styles.formWrapper}
            behavior={
              Platform.OS === 'ios'
                ? 'padding'
                : undefined
            }
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.formContent}
            >
              <Text style={styles.formTitle}>
                {editingId
                  ? 'Edit Product'
                  : 'Add New Product'}
              </Text>

              {renderField(
                'Product Name',
                'name',
                'Enter product name'
              )}

              {renderField(
                'Description',
                'description',
                'Enter product description',
                { multiline: true }
              )}

              {renderField(
                'Price (DA)',
                'price',
                'Enter price',
                { keyboardType: 'decimal-pad' }
              )}

              {renderField(
                'Category',
                'category',
                'Enter category'
              )}

              {renderField(
                'Image URL',
                'imageUrl',
                'Example: /images/images.jpeg',
                { autoCapitalize: 'none' }
              )}

              {renderField(
                'Stock Quantity',
                'stock',
                'Enter available quantity',
                { keyboardType: 'number-pad' }
              )}

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  saving && styles.disabledButton,
                ]}
                onPress={saveProduct}
                disabled={saving}
                activeOpacity={0.8}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingId
                      ? 'Save Changes'
                      : 'Add Product'}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeForm}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>
                  Back to Dashboard
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>

        ) : (

          /* ================================== */
          /* STORE INFORMATION FORM */
          /* ================================== */

          <KeyboardAvoidingView
            style={styles.formWrapper}
            behavior={
              Platform.OS === 'ios'
                ? 'padding'
                : undefined
            }
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.formContent}
            >
              <Text style={styles.formTitle}>
                Store Information
              </Text>

              <Text style={styles.settingsDescription}>
                Manage the information displayed publicly
                on the Contact screen.
              </Text>

              {settingsLoading ? (
                <ActivityIndicator
                  size="large"
                  color="#B9674B"
                  style={styles.settingsLoader}
                />
              ) : (
                <>
                  {renderSettingsField(
                    'Store Email',
                    'email',
                    'example@store.com',
                    {
                      keyboardType: 'email-address',
                      autoCapitalize: 'none',
                    }
                  )}

                  {renderSettingsField(
                    'Phone Number',
                    'phone',
                    '+213...',
                    {
                      keyboardType: 'phone-pad',
                    }
                  )}

                  {renderSettingsField(
                    'WhatsApp Number',
                    'whatsapp',
                    '+213...',
                    {
                      keyboardType: 'phone-pad',
                    }
                  )}

                  {renderSettingsField(
                    'Store Address',
                    'address',
                    'Enter store address',
                    {
                      multiline: true,
                    }
                  )}

                  {renderSettingsField(
                    'Instagram',
                    'instagram',
                    '@youraccount or profile URL',
                    {
                      autoCapitalize: 'none',
                    }
                  )}

                  {renderSettingsField(
                    'Facebook',
                    'facebook',
                    'Page name or profile URL',
                    {
                      autoCapitalize: 'none',
                    }
                  )}

                  {renderSettingsField(
                    'Opening Hours',
                    'openingHours',
                    'Example: Sat-Thu, 9:00-17:00',
                    {
                      multiline: true,
                    }
                  )}

                  <TouchableOpacity
                    style={[
                      styles.saveButton,
                      settingsSaving && styles.disabledButton,
                    ]}
                    onPress={saveStoreSettings}
                    disabled={settingsSaving}
                    activeOpacity={0.8}
                  >
                    {settingsSaving ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <Text style={styles.saveButtonText}>
                        Save Store Information
                      </Text>
                    )}
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeSettingsForm}
                disabled={settingsSaving}
              >
                <Text style={styles.cancelButtonText}>
                  Back to Dashboard
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </View>
    </SafeAreaView>
  );
}

// ==========================================
// STYLES
// ==========================================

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

  headerContainer: {
    backgroundColor: '#FFFCF7',
    paddingHorizontal: 16,
    paddingTop: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#E5D9CC',
    marginHorizontal: -16,
    marginBottom: 18,
  },

  intro: {
    marginBottom: 18,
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

  // Administrator profile

  profileCard: {
    backgroundColor: '#FFFCF7',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
  },

  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0DED0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  profileAvatarText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#B9674B',
  },

  profileInfo: {
    flex: 1,
  },

  profileName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#49372D',
  },

  profileEmail: {
    fontSize: 12,
    color: '#78695F',
    marginTop: 4,
  },

  profileRole: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#B9674B',
    marginTop: 5,
  },

  // Dashboard summary

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFCF7',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 18,
    padding: 14,
  },

  summaryNumber: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#B9674B',
  },

  summaryLabel: {
    fontSize: 12,
    color: '#78695F',
    marginTop: 3,
  },

  addButton: {
    backgroundColor: '#B9674B',
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 17,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  settingsButton: {
    backgroundColor: '#8A6854',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },

  settingsButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Product list

  list: {
    paddingBottom: 25,
  },

  productCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFCF7',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 18,
    padding: 12,
    marginBottom: 13,
  },

  productImage: {
    width: 105,
    height: 115,
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
  },

  productInfo: {
    flex: 1,
    marginLeft: 13,
    justifyContent: 'center',
  },

  productName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#49372D',
  },

  productCategory: {
    fontSize: 12,
    color: '#8A6854',
    marginTop: 4,
  },

  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#B9674B',
    marginTop: 6,
  },

  stockText: {
    fontSize: 12,
    color: '#78695F',
    marginTop: 3,
  },

  productActions: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },

  editButton: {
    backgroundColor: '#8A6854',
    paddingVertical: 8,
    paddingHorizontal: 17,
    borderRadius: 18,
  },

  deleteButton: {
    backgroundColor: '#B9674B',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 18,
  },

  actionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  emptyText: {
    textAlign: 'center',
    color: '#78695F',
    marginTop: 40,
    fontSize: 15,
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: '#78695F',
    marginTop: 12,
  },

  // Forms

  formWrapper: {
    flex: 1,
  },

  formContent: {
    paddingBottom: 35,
  },

  formTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#704C3B',
    marginBottom: 20,
  },

  fieldContainer: {
    marginBottom: 15,
  },

  fieldLabel: {
    color: '#49372D',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 7,
  },

  input: {
    backgroundColor: '#FFFCF7',
    borderWidth: 1,
    borderColor: '#E5D9CC',
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#49372D',
  },

  multilineInput: {
    minHeight: 95,
    paddingTop: 12,
  },

  settingsDescription: {
    color: '#78695F',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 20,
  },

  settingsLoader: {
    marginVertical: 25,
  },

  saveButton: {
    backgroundColor: '#B9674B',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 12,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  cancelButton: {
    backgroundColor: '#F1E7DB',
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 11,
  },

  cancelButtonText: {
    color: '#704C3B',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

