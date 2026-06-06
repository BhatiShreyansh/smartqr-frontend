import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Product } from '../../types/product.types';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { formatCurrency } from '../../utils/formatters';
import Badge from '../common/Badge';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onAddToCart?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onAddToCart,
}) => {
  const isLowStock = product.stock <= product.minStock;
  const isOutOfStock = product.stock === 0;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>📦</Text>
          </View>
        )}
        {isLowStock && !isOutOfStock && (
          <View style={styles.stockBadge}>
            <Badge label="Low" variant="warning" size="sm" />
          </View>
        )}
        {isOutOfStock && (
          <View style={styles.stockBadge}>
            <Badge label="Out" variant="danger" size="sm" />
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.sku} numberOfLines={1}>
          {product.sku}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatCurrency(product.sellingPrice)}</Text>
          {product.mrp > product.sellingPrice && (
            <Text style={styles.mrp}>{formatCurrency(product.mrp)}</Text>
          )}
        </View>
        <Text style={styles.stock}>
          Stock: {product.stock} {product.unit}
        </Text>
      </View>

      {onAddToCart && (
        <TouchableOpacity
          style={[styles.addBtn, isOutOfStock && styles.addBtnDisabled]}
          onPress={isOutOfStock ? undefined : onAddToCart}
          disabled={isOutOfStock}
        >
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    width: '48%',
    marginBottom: spacing.md,
  },
  imageContainer: {
    position: 'relative',
    height: 120,
    backgroundColor: colors.surfaceLight,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    fontSize: 36,
  },
  stockBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
  },
  info: {
    padding: spacing.sm,
  },
  name: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: 2,
  },
  sku: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 2,
  },
  price: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  mrp: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  stock: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  addBtn: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: {
    backgroundColor: colors.border,
  },
  addBtnText: {
    color: colors.white,
    fontSize: fontSizes.lg,
    lineHeight: 22,
    fontWeight: fontWeights.bold,
  },
});

export default ProductCard;
