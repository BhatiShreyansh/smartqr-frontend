import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatCurrency } from '../../utils/formatters';
import { Product } from '../../types/product.types';
import { Alert, Platform } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { deleteProductThunk } from '../../store/slices/productSlice';
import { useAppTheme } from '../../hooks/useAppTheme';


const ProductDetailScreen = ({ route, navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const { product: routeProduct } = route.params as { product: Product };
  const product = useAppSelector(state => 
    state.product.products.find(p => p._id === routeProduct._id) || state.product.selectedProduct || routeProduct
  );
  const dispatch = useAppDispatch();
  const [isDeleteModalVisible, setDeleteModalVisible] = React.useState(false);
  const { isLoading } = useAppSelector(state => state.product);

  if (!product) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Product not found.</Text>
      </SafeAreaView>
    );
  }

  const isLowStock = product.stock <= product.minStock && product.stock > 0;
  const isOutOfStock = product.stock === 0;

  const handleDeleteConfirm = async () => {
    const result = await dispatch(deleteProductThunk(product._id));
    setDeleteModalVisible(false);
    if (deleteProductThunk.fulfilled.match(result)) {
      navigation.goBack();
    } else {
      if (Platform.OS === 'web') {
        window.alert(result.payload as string);
      } else {
        Alert.alert("Error", result.payload as string);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>Product Details</Text>
        </View>

        <TouchableOpacity 
          style={styles.editBtn}
          onPress={() => navigation.navigate('AddProduct', { product })}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <Icon name="pencil" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Product Identity */}
        <View style={styles.identityCard}>
          <View style={styles.imagePlaceholder}>
            {product.images && product.images.length > 0 ? (
              <Image source={{ uri: product.images[0] }} style={styles.detailImage} />
            ) : (
              <Icon name="package-variant" size={64} color={COLORS.textMuted} />
            )}
          </View>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.category}>
            {typeof product.category === 'object' && product.category !== null 
              ? (product.category as any).name 
              : product.category}
          </Text>
          
          <View style={styles.badgeRow}>
            {isLowStock && <Badge label="Low Stock" variant="warning" />}
            {isOutOfStock && <Badge label="Out of Stock" variant="danger" />}
            {!isLowStock && !isOutOfStock && <Badge label="In Stock" variant="success" />}
            <Badge label={`${product.stock} ${product.unit}`} variant="primary" />
          </View>
        </View>

        {/* Pricing Info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Pricing Details</Text>
          
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Selling Price</Text>
              <Text style={styles.priceHighlight}>{formatCurrency(product.price)}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>MRP</Text>
              <Text style={styles.value}>{formatCurrency(product.mrp)}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Cost Price</Text>
              <Text style={styles.value}>{formatCurrency(product.costPrice)}</Text>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>GST Rate</Text>
              <Text style={styles.value}>{product.gstRate}%</Text>
            </View>
          </View>
        </View>

        {/* Barcode/QR Section */}
        <View style={styles.card}>
          <View style={styles.qrHeader}>
            <Text style={styles.sectionTitle}>Barcode & SKU</Text>
            <TouchableOpacity onPress={() => navigation.navigate('QRGenerator', { product })}>
              <Text style={styles.linkText}>Print Label</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.barcodeBox}>
            <Icon name="barcode" size={64} color={COLORS.text} />
            <Text style={styles.barcodeText}>{product.barcode || 'N/A'}</Text>
          </View>
          <Text style={styles.skuText}>SKU: {product.sku}</Text>
        </View>

      </ScrollView>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <Button 
          title="Delete Product" 
          variant="danger"
          onPress={() => setDeleteModalVisible(true)} 
          fullWidth
        />
      </View>

      <ConfirmModal
        visible={isDeleteModalVisible}
        title="Delete Product"
        message={`Are you sure you want to permanently delete "${product.name}"? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModalVisible(false)}
      />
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
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  headerTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
    textAlign: 'center',
  },
  editBtn: {
    padding: SPACING.xs,
    backgroundColor: COLORS.primaryLight + '22',
    borderRadius: BORDER_RADIUS.full,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: SPACING.md,
  },
  identityCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.md,
  },
  imagePlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 4,
    borderColor: COLORS.surface,
    ...SHADOW.sm,
    overflow: 'hidden',
  },
  detailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  productName: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  category: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
    marginBottom: SPACING.lg,
    letterSpacing: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
    marginBottom: SPACING.lg,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.lg,
  },
  col: {
    flex: 1,
    backgroundColor: COLORS.surfaceLight,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  label: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  value: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
  },
  priceHighlight: {
    ...TYPOGRAPHY.h3,
    color: COLORS.success,
  },
  divider: {
    height: 1,
    backgroundColor: 'transparent',
    marginVertical: SPACING.xs,
  },
  qrHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  linkText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.primary,
    fontWeight: '600',
  },
  barcodeBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  barcodeText: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
    letterSpacing: 2,
    marginTop: SPACING.sm,
  },
  skuText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  footer: {
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
    paddingBottom: SPACING.xxl,
  },
  errorText: {
    ...TYPOGRAPHY.title,
    color: COLORS.danger,
    textAlign: 'center',
    marginTop: SPACING.xxl,
  },
});

export default ProductDetailScreen;
