import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import Button from '../../components/common/Button';
import { Product } from '../../types/product.types';
import { formatCurrency } from '../../utils/formatters';
import { useAppTheme } from '../../hooks/useAppTheme';


const QRGeneratorScreen = ({ route, navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const { product } = route.params as { product: Product };

  if (!product) return null;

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
        <Text style={styles.headerTitle}>Print Label</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        
        {/* Printable Label Preview */}
        <View style={styles.labelPreviewContainer}>
          <Text style={styles.previewTitle}>Label Preview</Text>
          
          <View style={styles.labelCard}>
            <Text style={styles.shopName}>MY KIRAANA STORE</Text>
            
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
              <Text style={styles.price}>{formatCurrency(product.sellingPrice)}</Text>
              <Text style={styles.mrp}>MRP: {formatCurrency(product.mrp)}</Text>
            </View>
            
            <View style={styles.qrCodePlaceholder}>
              <Icon name="qrcode" size={120} color={COLORS.black} />
            </View>
            
            <Text style={styles.barcodeText}>{product.barcode || product.sku}</Text>
          </View>
        </View>

        <Text style={styles.instructionText}>
          Connect to a Bluetooth thermal printer to print these barcode labels for your shop items.
        </Text>

      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Button 
          title="Print Label (Bluetooth)" 
          onPress={() => {}} 
          size="lg"
          leftIcon={<Icon name="printer-wireless" size={20} color={COLORS.white} />}
        />
        <Button 
          title="Save as PDF" 
          variant="secondary"
          onPress={() => {}} 
          style={{ marginTop: SPACING.md }}
          leftIcon={<Icon name="file-pdf-box" size={20} color={COLORS.primary} />}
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
  content: {
    flex: 1,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  labelPreviewContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  previewTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },
  labelCard: {
    width: 250,
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCC',
    borderStyle: 'dashed',
    ...SHADOW.md,
  },
  shopName: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    letterSpacing: 1,
  },
  productInfo: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: 2,
  },
  price: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.black,
  },
  mrp: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
  },
  qrCodePlaceholder: {
    padding: SPACING.sm,
  },
  barcodeText: {
    fontSize: 12,
    letterSpacing: 2,
    color: COLORS.black,
    marginTop: SPACING.xs,
  },
  instructionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  footer: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
});

export default QRGeneratorScreen;
