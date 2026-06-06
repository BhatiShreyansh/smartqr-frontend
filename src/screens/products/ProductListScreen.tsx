import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import Input from '../../components/common/Input';
import ProductListItem from '../../components/product/ProductListItem';
import { addItem } from '../../store/slices/cartSlice';
import { fetchProducts } from '../../store/slices/productSlice';
import { Product } from '../../types/product.types';
import StockAdjustmentModal from '../../components/product/StockAdjustmentModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import { updateStockThunk } from '../../store/slices/productSlice';
import { useAppTheme } from '../../hooks/useAppTheme';


const ProductListScreen = ({ navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const [searchQuery, setSearchQuery] = useState('');
  const [adjustStockProduct, setAdjustStockProduct] = useState<Product | null>(null);
  const [addedToCartProduct, setAddedToCartProduct] = useState<Product | null>(null);
  const { products, isLoading, totalCount } = useAppSelector((state) => state.product);
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchProducts({}));
  }, [dispatch]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (p.barcode && p.barcode.includes(searchQuery))
  );

  const handleAddToCart = (product: Product) => {
    dispatch(addItem(product));
    setAddedToCartProduct(product);
  };

  const handleAddStock = (quantity: number) => {
    if (adjustStockProduct) {
      dispatch(updateStockThunk({ id: adjustStockProduct._id, quantity, operation: 'add' }));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Inventory</Text>
            <Text style={styles.subtitle}>Total Items: {totalCount || products.length}</Text>
          </View>
          <TouchableOpacity 
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddProduct')}
          >
            <Icon name="plus" size={20} color={COLORS.white} />
            <Text style={styles.addBtnText}>Add New</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.searchContainer}>
          <Input 
            placeholder="Search products or barcode..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Icon name="magnify" size={24} color={COLORS.textSecondary} />}
          />
        </View>
      </View>

      {/* List */}
      <FlatList 
        data={filteredProducts}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ProductListItem 
            product={item} 
            onPress={() => navigation.navigate('ProductDetail', { product: item })}
            onAddToCart={() => handleAddToCart(item)}
            onAddStock={() => setAdjustStockProduct(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="package-variant" size={64} color={COLORS.borderLight} />
            <Text style={styles.emptyTitle}>No products found</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your search or add a new product to your inventory.</Text>
          </View>
        }
      />

      {adjustStockProduct && (
        <StockAdjustmentModal
          visible={!!adjustStockProduct}
          onClose={() => setAdjustStockProduct(null)}
          onAddStock={handleAddStock}
          productName={adjustStockProduct.name}
          currentStock={adjustStockProduct.stock}
        />
      )}

      <ConfirmModal
        visible={!!addedToCartProduct}
        title="Added to Bill ✅"
        message={`${addedToCartProduct?.name} has been successfully added to your current bill.`}
        confirmText="Go to Bill"
        cancelText="Add more items"
        type="success"
        onConfirm={() => {
          setAddedToCartProduct(null);
          navigation.navigate('BillingTab');
        }}
        onCancel={() => setAddedToCartProduct(null)}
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
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.xs,
  },
  addBtnText: {
    ...TYPOGRAPHY.label,
    color: COLORS.white,
  },
  searchContainer: {
    marginBottom: 0,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    marginTop: SPACING.xxxl,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginTop: SPACING.lg,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
});

export default ProductListScreen;
