import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { createOrderThunk } from '../../store/slices/orderSlice';
import { clearCart } from '../../store/slices/cartSlice';
import { fetchProducts } from '../../store/slices/productSlice';
import { CreateOrderPayload } from '../../types/order.types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { LinearGradient } from 'expo-linear-gradient';
import QRCode from 'react-native-qrcode-svg';
import { useAppTheme } from '../../hooks/useAppTheme';


type PaymentMethod = 'cash' | 'upi' | 'card' | 'credit';

const PaymentScreen = ({ navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const insets = useSafeAreaInsets();
  const cartState = useAppSelector((state) => state.cart);
  const { totalAmount: reduxTotal, customerId } = cartState;
  
  // Freeze total so it doesn't drop to 0 when cart is cleared during transition
  const [total, setTotal] = useState(reduxTotal);

  React.useEffect(() => {
    // Sync total whenever reduxTotal changes, but ignore when it drops to 0 (cart cleared)
    if (reduxTotal > 0 || (reduxTotal === 0 && cartState.items.length > 0)) {
      setTotal(reduxTotal);
      // Also update the auto-filled cash amount if the bill total changes
      setCashReceived(reduxTotal.toString());
    }
  }, [reduxTotal, cartState.items.length]);

  const { isLoading } = useAppSelector((state) => state.order);
  const shop = useAppSelector((state) => state.auth.shop);
  const dispatch = useAppDispatch();
  
  const [method, setMethod] = useState<PaymentMethod>('cash');
  // Option 3: Auto-fill the cash received input with the exact bill amount
  const [cashReceived, setCashReceived] = useState(reduxTotal > 0 ? reduxTotal.toString() : '');

  const methods: { id: PaymentMethod; label: string; icon: string }[] = [
    { id: 'cash', label: 'Cash', icon: 'cash-multiple' },
    { id: 'upi', label: 'UPI / QR', icon: 'qrcode-scan' },
    { id: 'card', label: 'Card', icon: 'credit-card-outline' },
    { id: 'credit', label: 'Udhaar', icon: 'book-open-outline' },
  ];

  const receivedAmount = parseFloat(cashReceived) || 0;
  const change = Math.max(0, receivedAmount - total);
  
  // Maximum allowed extra cash to prevent typing mistakes (e.g. adding an extra zero)
  const MAX_EXTRA_CASH = 2000;
  const isCashAmountUnrealistic = method === 'cash' && receivedAmount > total + MAX_EXTRA_CASH;

  const handlePayment = async () => {
    Keyboard.dismiss();

    if (cartState.items.length === 0) {
      alert('Cart is empty. Please add items to bill.');
      navigation.popToTop(); // Go back to Billing screen
      return;
    }

    const payload: CreateOrderPayload = {
      items: cartState.items.map(item => ({
        productId: item.productId,
        qty: item.quantity || item.qty, // handle quantity properly
        price: item.sellingPrice || item.price,
        discount: item.discount || 0
      })),
      paymentMethod: method,
      customerId: cartState.customerId || undefined,
      customerName: cartState.customerName || undefined,
      discountAmount: cartState.discountAmount || 0,
      notes: cartState.notes || undefined,
      cashReceived: method === 'cash' ? receivedAmount : undefined,
    };

    try {
      const resultAction = await dispatch(createOrderThunk(payload)).unwrap();
      
      // Refresh inventory so stock and sold counts update instantly
      dispatch(fetchProducts({ reset: true }));
      
      // Blur active element to prevent aria-hidden warnings on Web
      if (typeof document !== 'undefined' && document.activeElement) {
        (document.activeElement as HTMLElement).blur();
      }
      navigation.navigate('BillSuccess', { 
        orderNumber: resultAction.orderNumber || 'INV-SUCCESS', 
        orderId: resultAction._id,
        total, 
        method,
        cashReceived: resultAction.cashReceived,
        changeReturned: resultAction.changeReturned
      });
    } catch (error) {
      alert(error || 'Failed to create order');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: Platform.OS === 'web' ? 0 : insets.bottom }]}>
      {/* Total Amount Header */}
      <View style={styles.headerAmount}>
        <Text style={styles.amountLabel}>Total Payable</Text>
        <Text style={styles.amountValue}>₹{total.toFixed(2)}</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.sectionTitle}>Select Payment Method</Text>
        
        {/* Payment Methods Grid */}
        <View style={styles.methodsGrid}>
          {methods.map((m) => (
            <TouchableOpacity 
              key={m.id}
              style={[
                styles.methodCard,
                method === m.id && styles.methodCardActive,
                m.id === 'credit' && !customerId && styles.methodCardDisabled
              ]}
              onPress={() => setMethod(m.id)}
              disabled={m.id === 'credit' && !customerId}
            >
              <Icon 
                name={m.icon} 
                size={32} 
                color={method === m.id ? COLORS.white : COLORS.primary} 
              />
              <Text style={[
                styles.methodLabel,
                method === m.id && styles.methodLabelActive,
                m.id === 'credit' && !customerId && styles.methodLabelDisabled
              ]}>
                {m.label}
              </Text>
              
              {method === m.id && (
                <View style={styles.activeIndicator} />
              )}
            </TouchableOpacity>
          ))}
        </View>
        
        {method === 'credit' && !customerId && (
          <Text style={styles.warningText}>
            * Please select a customer to allow Udhaar (Credit) payment.
          </Text>
        )}

        {/* Dynamic Payment Details */}
        {method === 'cash' && (
          <View style={styles.detailsCard}>
            <Input 
              label="Cash Received (₹)"
              placeholder="Enter amount given by customer"
              value={cashReceived}
              onChangeText={setCashReceived}
              keyboardType="numeric"
            />
            {receivedAmount > total && !isCashAmountUnrealistic && (
              <View style={styles.changeContainer}>
                <Text style={styles.changeLabel}>Return Change:</Text>
                <Text style={styles.changeValue}>₹{change.toFixed(2)}</Text>
              </View>
            )}
            {isCashAmountUnrealistic && (
              <Text style={[styles.warningText, { marginTop: SPACING.md, marginBottom: 0 }]}>
                Amount seems too high. Please check for typing mistakes.
              </Text>
            )}
          </View>
        )}

        {method === 'upi' && (
          <View style={styles.detailsCard}>
            <View style={styles.qrPlaceholder}>
              <View style={{ padding: SPACING.sm, backgroundColor: '#FFF', borderRadius: BORDER_RADIUS.md }}>
                <QRCode
                  value={`upi://pay?pa=${(shop?.upiId || 'kirana@upi').trim()}&pn=${encodeURIComponent((shop?.name || 'Kirana Shop').replace(/[^a-zA-Z0-9 ]/g, '').trim())}&am=${total.toFixed(2)}&cu=INR&mc=0000&tr=INV${Date.now()}`}
                  size={180}
                  color="black"
                  backgroundColor="white"
                />
              </View>
              <Text style={styles.qrText}>Scan this QR with any UPI app</Text>
              <Text style={styles.qrAmount}>₹{total.toFixed(2)}</Text>
            </View>
          </View>
        )}

        {method === 'card' && (
          <View style={styles.detailsCard}>
            <Icon name="credit-card-wireless" size={64} color={COLORS.primary} style={{alignSelf: 'center'}} />
            <Text style={styles.cardText}>Process payment on POS machine.</Text>
          </View>
        )}

        {method === 'credit' && customerId && (
          <View style={styles.detailsCard}>
            <Icon name="book-check-outline" size={64} color={COLORS.warning} style={{alignSelf: 'center'}} />
            <Text style={styles.cardText}>Amount will be added to customer's Khata (Ledger).</Text>
          </View>
        )}

      </ScrollView>

      {/* Footer Action */}
      <View style={styles.footer}>
        <Button 
          title={isLoading ? 'Processing...' : method === 'credit' ? `Confirm Udhaar (₹${total.toFixed(2)})` : `Confirm Payment Received (₹${total.toFixed(2)})`} 
          onPress={handlePayment} 
          size="lg"
          disabled={isLoading || (method === 'cash' && (receivedAmount < total || isCashAmountUnrealistic))}
        />
      </View>
    </View>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerAmount: {
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  amountLabel: {
    ...TYPOGRAPHY.title,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  amountValue: {
    ...TYPOGRAPHY.currencyLarge,
    color: COLORS.text,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    marginTop: SPACING.sm,
    textTransform: 'uppercase',
  },
  methodsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  methodCard: {
    width: '47%',
    backgroundColor: COLORS.surfaceLight,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
    overflow: 'hidden',
  },
  methodCardActive: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.primary,
  },
  methodCardDisabled: {
    opacity: 0.5,
  },
  methodLabel: {
    ...TYPOGRAPHY.title,
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },
  methodLabelActive: {
    color: COLORS.white,
  },
  methodLabelDisabled: {
    color: COLORS.textMuted,
  },
  activeIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.accent,
  },
  warningText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.warning,
    marginTop: -SPACING.md,
    marginBottom: SPACING.xl,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  changeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  changeLabel: {
    ...TYPOGRAPHY.title,
    color: COLORS.textSecondary,
  },
  changeValue: {
    ...TYPOGRAPHY.h2,
    color: COLORS.success,
  },
  qrPlaceholder: {
    alignItems: 'center',
    padding: SPACING.md,
  },
  qrText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
  qrAmount: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  cardText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  footer: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});

export default PaymentScreen;
