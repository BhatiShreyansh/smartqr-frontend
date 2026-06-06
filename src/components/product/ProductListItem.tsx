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

interface ProductListItemProps {
  product: Product;
  onPress: () => void;
  onAddToCart?: () => void;
  onAddStock?: () => void;
  showCategory?: boolean;
}

const ProductListItem: React.FC<ProductListItemProps> = ({
  product,
  onPress,
  onAddToCart,
  onAddStock,
  showCategory = true,
}) => {
  const isLowStock = product.stock <= product.minStock && product.stock > 0;
  const isOutOfStock = product.stock === 0;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        {product.images && product.images.length > 0 ? (
          <Image source={{ uri: product.images[0] }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>📦</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        {showCategory && (
          <Text style={styles.category} numberOfLines={1}>
            {typeof product.category === 'string'
              ? product.category
              : product.category?.name}
          </Text>
        )}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Price</Text>
            <Text style={styles.statValuePrimary}>{formatCurrency(product.price)}</Text>
          </View>
          <View style={styles.statBoxDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>In Stock</Text>
            <Text style={styles.statValue}>{product.stock}</Text>
          </View>
          <View style={styles.statBoxDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Sold</Text>
            <Text style={styles.statValueSuccess}>{product.totalSold || 0}</Text>
          </View>
        </View>
        
        <View style={styles.badgesRow}>
          {isLowStock && <Badge label="Low Stock" variant="warning" size="sm" />}
          {isOutOfStock && <Badge label="Out of Stock" variant="danger" size="sm" />}
        </View>
        
        {onAddStock && (
          <TouchableOpacity style={styles.addStockBtn} onPress={onAddStock}>
            <Text style={styles.addStockText}>+ Add Stock</Text>
          </TouchableOpacity>
        )}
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
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  imageContainer: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceLight,
    overflow: 'hidden',
    marginRight: spacing.md,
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
    fontSize: 24,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: 2,
  },
  category: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginBottom: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statBoxDivider: {
    width: 1,
    height: 20,
    backgroundColor: colors.border,
    marginHorizontal: spacing.sm,
  },
  statLabel: {
    fontSize: fontSizes.xs - 1,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  statValuePrimary: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  statValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  statValueSuccess: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.success || '#00C853',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  addBtnDisabled: {
    backgroundColor: colors.border,
  },
  addBtnText: {
    color: colors.white,
    fontSize: fontSizes.xl,
    lineHeight: 24,
    fontWeight: fontWeights.bold,
  },
  addStockBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: colors.primaryLight + '44',
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.primary,
    marginTop: spacing.xs,
  },
  addStockText: {
    color: colors.primary,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
  },
});

export default ProductListItem;
