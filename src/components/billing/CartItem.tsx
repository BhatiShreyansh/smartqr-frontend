import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { CartItem as CartItemType } from '../../types/order.types';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { formatCurrency } from '../../utils/formatters';
import { useAppDispatch } from '../../store/hooks';
import { updateQuantity, removeItem, toggleItemDiscount } from '../../store/slices/cartSlice';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';

interface CartItemProps {
  item: CartItemType;
}

const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const dispatch = useAppDispatch();

  const handleIncrease = () => {
    dispatch(updateQuantity({ productId: item.productId, quantity: item.qty + 1 }));
  };

  const handleDecrease = () => {
    if (item.qty <= 1) {
      dispatch(removeItem(item.productId));
    } else {
      dispatch(updateQuantity({ productId: item.productId, quantity: item.qty - 1 }));
    }
  };

  const handleRemove = () => {
    dispatch(removeItem(item.productId));
  };

  return (
    <View style={styles.container}>
      {item.images && item.images.length > 0 ? (
        <View style={styles.cartImageContainer}>
          <Image source={{ uri: item.images[0] }} style={styles.cartImage} />
        </View>
      ) : null}
      <View style={styles.productInfo}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.price}>
          {item.isDiscountApplied ? (
            <>
              <Text style={styles.strikePrice}>{formatCurrency(item.price)}</Text>
              {' → '}
              <Text style={styles.discountedPrice}>
                {formatCurrency(item.price * (1 - (item.maxDiscountPercent || 0) / 100))}
              </Text>
            </>
          ) : (
            formatCurrency(item.price)
          )}
          {' / '}{item.unit}
        </Text>
        
        {/* Discount Toggle Button */}
        {!!item.maxDiscountPercent && item.maxDiscountPercent > 0 && (
          <TouchableOpacity 
            style={[styles.discountBtn, item.isDiscountApplied && styles.discountBtnActive]} 
            onPress={() => dispatch(toggleItemDiscount(item.productId))}
          >
            <Icon name="tag-outline" size={14} color={item.isDiscountApplied ? colors.white : colors.primary} />
            <Text style={[styles.discountBtnText, item.isDiscountApplied && styles.discountBtnTextActive]}>
              {item.isDiscountApplied ? `Applied ${item.maxDiscountPercent}% Off` : `Apply ${item.maxDiscountPercent}% Off`}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.actions}>
        <View style={styles.stepper}>
          <TouchableOpacity style={styles.stepBtn} onPress={handleDecrease}>
            <Text style={styles.stepBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.qty}>{item.qty}</Text>
          <TouchableOpacity style={styles.stepBtn} onPress={handleIncrease}>
            <Text style={styles.stepBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.total}>
          {formatCurrency(item.isDiscountApplied 
            ? (item.price * item.qty) * (1 - (item.maxDiscountPercent || 0) / 100) 
            : item.price * item.qty)}
        </Text>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleRemove}>
          <Icon name="trash-can-outline" size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cartImageContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surfaceLight,
    marginRight: spacing.sm,
  },
  cartImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  productInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  name: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: 2,
  },
  price: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  strikePrice: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  discountedPrice: {
    color: colors.success,
    fontWeight: fontWeights.bold,
  },
  discountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primaryLight + '30',
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  discountBtnActive: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  discountBtnText: {
    fontSize: fontSizes.xs - 1,
    color: colors.primary,
    fontWeight: fontWeights.semibold,
  },
  discountBtnTextActive: {
    color: colors.white,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  stepBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceLight,
  },
  stepBtnText: {
    color: colors.primary,
    fontSize: fontSizes.lg,
    lineHeight: 22,
    fontWeight: fontWeights.bold,
  },
  qty: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.text,
    minWidth: 28,
    textAlign: 'center',
  },
  total: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.primary,
    minWidth: 64,
    textAlign: 'right',
  },
  deleteBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
    backgroundColor: colors.danger + '15',
    marginLeft: spacing.xs,
  },
});

export default CartItem;
