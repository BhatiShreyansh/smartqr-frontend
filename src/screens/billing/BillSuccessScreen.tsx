import React, { useEffect } from 'react';
import { View, Text, StyleSheet, BackHandler, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import Button from '../../components/common/Button';
import { useAppDispatch } from '../../store/hooks';
import { clearCart } from '../../store/slices/cartSlice';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../../hooks/useAppTheme';


const BillSuccessScreen = ({ navigation, route }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const dispatch = useAppDispatch();
  const { orderNumber = 'INV-1001', orderId, total = 0, method = 'cash', cashReceived, changeReturned } = route.params || {};

  useEffect(() => {
    // Clear cart upon successful payment, delayed to prevent visual glitch on previous screen during transition
    const timer = setTimeout(() => {
      dispatch(clearCart());
    }, 500);
    
    // Prevent back navigation to payment screen
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      navigation.navigate('Main', { screen: 'Dashboard' });
      return true;
    });
    return () => {
      backHandler.remove();
      clearTimeout(timer);
    };
  }, [dispatch, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.content}>
        {/* Success Icon */}
        <LinearGradient 
          colors={COLORS.gradientSuccess} 
          style={styles.iconContainer}
        >
          <Icon name="check" size={64} color={COLORS.white} />
        </LinearGradient>

        <Text style={styles.title}>Payment Successful!</Text>
        <Text style={styles.subtitle}>Order has been placed successfully.</Text>

        {/* Bill Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.row}>
            <Text style={styles.label}>Invoice No:</Text>
            <Text style={styles.value}>{orderNumber}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Amount Paid:</Text>
            <Text style={styles.amount}>₹{total.toFixed(2)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Payment Mode:</Text>
            <Text style={[styles.value, { textTransform: 'capitalize' }]}>{method}</Text>
          </View>
          {method === 'cash' && cashReceived !== undefined && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Cash Received:</Text>
                <Text style={styles.value}>₹{Number(cashReceived).toFixed(2)}</Text>
              </View>
              {changeReturned !== undefined && changeReturned > 0 && (
                <View style={styles.row}>
                  <Text style={styles.label}>Change Returned:</Text>
                  <Text style={[styles.value, { color: COLORS.warning }]}>₹{Number(changeReturned).toFixed(2)}</Text>
                </View>
              )}
            </>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>{new Date().toLocaleString()}</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionGrid}>
          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => {
              if (orderId) {
                navigation.navigate('InvoicePreview', { orderId });
              } else {
                alert('Order ID not found!');
              }
            }}
          >
            <Icon name="printer" size={24} color={COLORS.primary} />
            <Text style={styles.actionText}>Print Bill</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => {
              if (orderId) {
                navigation.navigate('InvoicePreview', { orderId, autoShare: true });
              } else {
                alert('Order ID not found!');
              }
            }}
          >
            <Icon name="share-variant" size={24} color={COLORS.success} />
            <Text style={styles.actionText}>Share PDF</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <Button 
          title="New Bill" 
          onPress={() => navigation.popToTop()} 
          size="lg"
        />
        <Button 
          title="Go to Dashboard" 
          variant="secondary"
          onPress={() => navigation.navigate('Main', { screen: 'Dashboard' })} 
          style={{ marginTop: SPACING.md }}
        />
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
    shadowColor: COLORS.success,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xxl,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: SPACING.md,
  },
  label: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  value: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
  },
  amount: {
    ...TYPOGRAPHY.h3,
    color: COLORS.success,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    width: '100%',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceLight,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  actionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '500',
  },
  footer: {
    padding: SPACING.xl,
  },
});

export default BillSuccessScreen;
