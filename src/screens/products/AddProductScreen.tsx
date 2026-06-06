import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import { useAppDispatch } from '../../store/hooks';
import { addProductThunk, updateProductThunk } from '../../store/slices/productSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { Product } from '../../types/product.types';
import * as ImagePicker from 'expo-image-picker';
import { productApi } from '../../api/product.api';
import { useAppTheme } from '../../hooks/useAppTheme';


const AddProductScreen = ({ route, navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const dispatch = useAppDispatch();
  const editingProduct = route.params?.product as Product | undefined;
  const isEditing = !!editingProduct;
  
  // Form State
  const [name, setName] = useState(editingProduct?.name || '');
  const [barcode, setBarcode] = useState(editingProduct?.barcode || '');
  const [category, setCategory] = useState(typeof editingProduct?.category === 'string' ? editingProduct.category : (editingProduct?.category?.name || ''));
  const [costPrice, setCostPrice] = useState(editingProduct?.costPrice?.toString() || '');
  const [sellingPrice, setSellingPrice] = useState(editingProduct?.price?.toString() || '');
  const [mrp, setMrp] = useState(editingProduct?.mrp?.toString() || '');
  const [stock, setStock] = useState(editingProduct?.stock?.toString() || '');
  const [maxDiscountPercent, setMaxDiscountPercent] = useState(editingProduct?.maxDiscountPercent?.toString() || '0');
  const [gstRate, setGstRate] = useState(editingProduct?.gstRate?.toString() || '0');
  
  const [imageUri, setImageUri] = useState(editingProduct?.images?.[0] || '');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const pickImage = async (useCamera = false) => {
    try {
      let result;
      if (useCamera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission needed', 'Camera permission is required');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.7,
        });
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission needed', 'Gallery permission is required');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.7,
        });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        await uploadSelectedImage(uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const uploadSelectedImage = async (uri: string) => {
    try {
      setIsUploadingImage(true);
      const response = await productApi.uploadImage(uri);
      if (response.data.success) {
        setImageUri(response.data.data.url);
      }
    } catch (error: any) {
      Alert.alert('Upload Failed', error?.message || 'Could not upload image');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSave = async () => {
    // Generate SKU based on name if empty
    const generatedSku = editingProduct?.sku || (name.substring(0, 3).toUpperCase() + '-' + Date.now().toString().slice(-4));
    
    const productData = {
      name,
      sku: generatedSku,
      barcode,
      categoryName: category,
      price: Number(sellingPrice),
      sellingPrice: Number(sellingPrice),
      mrp: Number(mrp) || Number(sellingPrice),
      costPrice: Number(costPrice) || 0,
      unit: editingProduct?.unit || 'piece',
      stock: Number(stock),
      minStock: editingProduct?.minStock || 5,
      images: imageUri ? [imageUri] : [],
      isActive: editingProduct?.isActive ?? true,
      gstRate: Number(gstRate) || 0,
      description: editingProduct?.description || '',
      maxDiscountPercent: Number(maxDiscountPercent) || 0,
    };

    let result;
    if (isEditing) {
      result = await dispatch(updateProductThunk({ id: editingProduct._id, data: productData }));
    } else {
      result = await dispatch(addProductThunk(productData as any));
    }
    
    if (updateProductThunk.rejected.match(result) || addProductThunk.rejected.match(result)) {
      Alert.alert('Error', result.payload as string);
    } else {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? 'Edit Product' : 'Add New Product'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          {/* Image Picker UI */}
          <View style={styles.imagePickerContainer}>
            <View style={styles.imageBox}>
              {isUploadingImage ? (
                <ActivityIndicator size="large" color={COLORS.primary} />
              ) : imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.productImage} />
              ) : (
                <Icon name="camera-plus" size={48} color={COLORS.textMuted} />
              )}
            </View>
            <View style={styles.imageBtnRow}>
              <TouchableOpacity style={styles.imageBtn} onPress={() => pickImage(true)}>
                <Icon name="camera" size={20} color={COLORS.primary} />
                <Text style={styles.imageBtnText}>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.imageBtn} onPress={() => pickImage(false)}>
                <Icon name="image" size={20} color={COLORS.primary} />
                <Text style={styles.imageBtnText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Basic Info</Text>
            
            <Input 
              label="Product Name"
              placeholder="e.g. Aashirvaad Atta 5kg"
              value={name}
              onChangeText={setName}
              required
            />
            
            <Input 
              label="Barcode / SKU"
              placeholder="Scan or type barcode"
              value={barcode}
              onChangeText={setBarcode}
              rightIcon={<Icon name="barcode-scan" size={24} color={COLORS.primary} />}
              onRightIconPress={() => {/* Open scanner camera */}}
            />
            
            <Input 
              label="Category"
              placeholder="e.g. Grocery, Dairy"
              value={category}
              onChangeText={setCategory}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Pricing & Stock</Text>
            
            <View style={styles.row}>
              <View style={styles.col}>
                <Input 
                  label="Cost Price (₹)"
                  placeholder="0.00"
                  value={costPrice}
                  onChangeText={setCostPrice}
                  keyboardType="numeric"
                  required
                />
              </View>
              <View style={styles.col}>
                <Input 
                  label="Selling Price (₹)"
                  placeholder="0.00"
                  value={sellingPrice}
                  onChangeText={setSellingPrice}
                  keyboardType="numeric"
                  required
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.col}>
                <Input 
                  label="MRP (₹)"
                  placeholder="0.00"
                  value={mrp}
                  onChangeText={setMrp}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.col}>
                <Input 
                  label="Current Stock"
                  placeholder="0"
                  value={stock}
                  onChangeText={setStock}
                  keyboardType="numeric"
                  required
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.col}>
                <Input 
                  label="Unit"
                  placeholder="e.g. piece, kg"
                  value="piece"
                  onChangeText={() => {}}
                />
              </View>
              <View style={styles.col}>
                <Input 
                  label="Max Discount (%)"
                  placeholder="e.g. 5"
                  value={maxDiscountPercent}
                  onChangeText={setMaxDiscountPercent}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.col}>
                <Input 
                  label="GST Rate (%)"
                  placeholder="e.g. 0, 5, 12, 18, 28"
                  value={gstRate}
                  onChangeText={setGstRate}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.col} />
            </View>
          </View>
          
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button 
          title={isEditing ? "Update Product" : "Save Product"} 
          onPress={handleSave} 
          size="lg"
          disabled={!name || !sellingPrice || !costPrice || !stock}
        />
      </View>
    </SafeAreaView>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    padding: SPACING.xs,
  },
  headerTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  sectionTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  col: {
    flex: 1,
  },
  footer: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  imagePickerContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  imageBox: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  imageBtnRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  imageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight + '22',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.xs,
  },
  imageBtnText: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
  },
});

export default AddProductScreen;
