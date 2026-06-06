import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import Input from '../../components/common/Input';
import CartItem from '../../components/billing/CartItem';
import BillSummary from '../../components/billing/BillSummary';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { fetchProducts } from '../../store/slices/productSlice';
import { useAppTheme } from '../../hooks/useAppTheme';


const BillingScreen = ({ navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { items, totalAmount: total, subtotal, taxAmount, discountAmount } = useAppSelector((state) => state.cart);
  const { products } = useAppSelector((state) => state.product);
  const dispatch = useAppDispatch();

  React.useEffect(() => {
    if (products.length === 0) {
      dispatch(fetchProducts({}));
    }
  }, [dispatch, products.length]);

  // Handle physical barcode scanner input or Enter key on search
  const handleBarcodeSubmit = () => {
    if (!searchQuery.trim()) return;
    
    // Find product matching exact barcode or name
    const foundProduct = products.find(p => 
      p.barcode === searchQuery.trim() || 
      p.sku === searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    if (foundProduct) {
      import('../../store/slices/cartSlice').then(({ addItem }) => {
        dispatch(addItem(foundProduct));
        setSearchQuery('');
      });
    } else {
      alert(`Product not found: ${searchQuery}`);
      setSearchQuery('');
    }
  };

  const handleProductSelect = (product: any) => {
    import('../../store/slices/cartSlice').then(({ addItem }) => {
      dispatch(addItem(product));
      setSearchQuery('');
      setShowSuggestions(false);
    });
  };

  const searchResults = searchQuery.trim() === '' ? [] : products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) || 
    (p.barcode && p.barcode.includes(searchQuery.trim())) ||
    (p.sku && p.sku.toLowerCase().includes(searchQuery.trim().toLowerCase()))
  ).slice(0, 5); // show max 5 suggestions

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Input 
            placeholder="Search products (e.g. Beer) or scan..."
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              setShowSuggestions(text.trim().length > 0);
            }}
            onSubmitEditing={handleBarcodeSubmit}
            blurOnSubmit={false} 
            leftIcon={<Icon name="magnify" size={24} color={COLORS.textSecondary} />}
            rightIcon={<Icon name="barcode-scan" size={24} color={COLORS.primary} />}
          />
        </View>
        
        {/* Autocomplete Suggestions */}
        {showSuggestions && searchResults.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {searchResults.map((product) => (
              <TouchableOpacity 
                key={product._id} 
                style={styles.suggestionItem}
                onPress={() => handleProductSelect(product)}
              >
                <View>
                  <Text style={styles.suggestionName}>{product.name}</Text>
                  <Text style={styles.suggestionStock}>In Stock: {product.stock}</Text>
                </View>
                <Text style={styles.suggestionPrice}>₹{product.price.toFixed(2)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyState}>
          <Icon name="cart-outline" size={64} color={COLORS.borderLight} />
          <Text style={styles.emptyTitle}>Cart is empty</Text>
          <Text style={styles.emptySubtitle}>Search for a product above to add it to the bill.</Text>
        </View>
      ) : (
        <>
          <FlatList 
            data={items}
            keyExtractor={(item) => item.productId}
            renderItem={({ item }) => (
              <CartItem item={item} />
            )}
            contentContainerStyle={styles.cartList}
          />
          <View style={styles.footer}>
            <BillSummary 
              subtotal={subtotal || 0}
              taxAmount={taxAmount || 0}
              discountAmount={discountAmount || 0}
              totalAmount={total || 0}
              itemCount={items.length}
            />
            <TouchableOpacity 
              style={styles.checkoutBtn}
              onPress={() => navigation.navigate('Cart')}
            >
              <Text style={styles.checkoutText}>Proceed to Checkout</Text>
              <View style={styles.checkoutAmount}>
                <Text style={styles.checkoutAmountText}>₹{total.toFixed(2)}</Text>
                <Icon name="chevron-right" size={20} color={COLORS.white} />
              </View>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Floating Scanner Button for quick access when list has items */}
      {items.length > 0 && (
        <TouchableOpacity style={styles.fab} onPress={() => {
           // We can keep the dummy scan or just focus the search
        }}>
          <Icon name="barcode-scan" size={28} color={COLORS.white} />
        </TouchableOpacity>
      )}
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
    borderBottomColor: COLORS.border,
    zIndex: 10, // Ensure suggestions float above the list
  },
  searchContainer: {
    marginBottom: 0,
    zIndex: 10,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 80, // right below the input
    left: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 100,
    maxHeight: 250,
  },
  suggestionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  suggestionName: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
  },
  suggestionStock: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  suggestionPrice: {
    ...TYPOGRAPHY.title,
    color: COLORS.primary,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginTop: SPACING.lg,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.sm,
  },
  scanBtnText: {
    ...TYPOGRAPHY.title,
    color: COLORS.white,
  },
  cartList: {
    padding: SPACING.md,
    paddingBottom: 100, // Space for footer
  },
  footer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  checkoutBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
  },
  checkoutText: {
    ...TYPOGRAPHY.title,
    color: COLORS.white,
  },
  checkoutAmount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkoutAmountText: {
    ...TYPOGRAPHY.h4,
    color: COLORS.white,
    marginRight: SPACING.xs,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: 200, // Above footer
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default BillingScreen;
