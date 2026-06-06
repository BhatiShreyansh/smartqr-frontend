import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { useIsFocused } from '@react-navigation/native';
import { applyDiscount, setNotes, clearCart } from '../../store/slices/cartSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import BillSummary from '../../components/billing/BillSummary';
import AlertModal from '../../components/common/AlertModal';
import { useAppTheme } from '../../hooks/useAppTheme';


const CartScreen = ({ navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const { items, customerName, totalAmount: total, discountAmount: currentDiscount, notes, subtotal, taxAmount } = useAppSelector((state) => state.cart);
  const [orderNotes, setOrderNotes] = useState(notes);
  const [alertConfig, setAlertConfig] = useState<{visible: boolean, title: string, message: string}>({
    visible: false, title: '', message: ''
  });
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();

  React.useEffect(() => {
    if (items.length === 0 && isFocused) {
      navigation.goBack();
    }
  }, [items.length, isFocused, navigation]);

  if (items.length === 0 && isFocused) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Customer Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Customer</Text>
          {customerName ? (
            <View style={styles.selectedCustomer}>
              <View style={styles.customerInfo}>
                <Icon name="account-circle" size={32} color={COLORS.primary} />
                <Text style={styles.customerName}>{customerName}</Text>
              </View>
              <TouchableOpacity onPress={() => {/* Remove customer logic */}}>
                <Icon name="close-circle" size={24} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.addCustomerBtn}
              onPress={() => alert('Customer Khata Module is coming soon! (Next Step)')}
            >
              <Icon name="account-plus-outline" size={24} color={COLORS.primary} />
              <Text style={styles.addCustomerText}>Add Customer</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Global Discount Section Removed for Security - Using Item-Level Discounts */}

        {/* Note Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Notes (Optional)</Text>
          <Input 
            placeholder="Add a note..."
            multiline
            numberOfLines={2}
            value={orderNotes}
            onChangeText={(text) => {
              setOrderNotes(text);
              dispatch(setNotes(text));
            }}
          />
        </View>

        {/* Summary */}
        <Text style={styles.sectionTitle}>Bill Summary</Text>
        <BillSummary 
          subtotal={subtotal || 0}
          taxAmount={taxAmount || 0}
          discountAmount={currentDiscount || 0}
          totalAmount={total || 0}
          itemCount={items.length}
        />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Amount Payable</Text>
          <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
        </View>
        <Button 
          title="Proceed to Pay" 
          onPress={() => navigation.navigate('Payment')} 
          size="lg"
        />
      </View>

      <AlertModal 
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={() => setAlertConfig(prev => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
  },
  selectedCustomer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  customerName: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
  },
  addCustomerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    gap: SPACING.sm,
  },
  addCustomerText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '500',
  },
  footer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  totalLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  totalValue: {
    ...TYPOGRAPHY.h2,
    color: COLORS.success,
  },
});

export default CartScreen;
