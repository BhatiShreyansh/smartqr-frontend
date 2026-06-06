import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchOrderById } from '../../store/slices/orderSlice';
import Button from '../../components/common/Button';
import { Order, OrderItem } from '../../types/order.types';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';


const InvoicePreviewScreen = ({ navigation, route }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const { orderId, autoShare } = route.params || {};
  const dispatch = useAppDispatch();
  const { currentOrder, isLoading, error } = useAppSelector(state => state.order);
  const shop = useAppSelector(state => state.auth.shop);

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderById(orderId));
    }
  }, [dispatch, orderId]);

  const handlePrint = () => {
    // In Web environment, use window.print
    // In native, we'll use a thermal printer library later
    if (typeof window !== 'undefined' && window.print) {
      window.print();
    } else {
      alert('Printing is only supported on web right now. Thermal printer integration is coming soon!');
    }
  };

  useEffect(() => {
    if (autoShare && currentOrder && !isLoading) {
      // Small timeout to ensure rendering is complete
      setTimeout(() => handleShare(), 500);
    }
  }, [autoShare, currentOrder, isLoading]);

  const handleShare = async () => {
    if (!currentOrder) return;
    try {
      const order = currentOrder as Order;
      
      // Simple HTML Receipt Template
      const htmlContent = `
        <html>
          <head>
            <style>
              body { font-family: monospace; padding: 20px; max-width: 400px; margin: 0 auto; color: black; }
              .center { text-align: center; }
              .bold { font-weight: bold; }
              .dashed { border-top: 1px dashed black; margin: 10px 0; }
              .flex { display: flex; justify-content: space-between; }
              .item-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
              .item-name { flex: 2; }
              .item-qty { flex: 1; text-align: center; }
              .item-price { flex: 1; text-align: right; }
            </style>
          </head>
          <body>
            <div class="center bold" style="font-size: 20px;">${shop?.name || 'My Kirana Shop'}</div>
            <div class="center" style="font-size: 12px;">${shop?.address || 'Main Market, City'}</div>
            <div class="center" style="font-size: 12px;">${shop?.phone ? 'Ph: ' + shop.phone : ''}</div>
            <div class="dashed"></div>
            <div class="flex"><span>Bill No:</span><span>${order.orderNumber}</span></div>
            <div class="flex"><span>Date:</span><span>${new Date(order.createdAt).toLocaleString()}</span></div>
            <div class="dashed"></div>
            <div class="item-row bold">
              <span class="item-name">Item</span>
              <span class="item-qty">Qty</span>
              <span class="item-price">Amount</span>
            </div>
            <div class="dashed"></div>
            ${order.items.map(item => `
              <div class="item-row">
                <span class="item-name">${item.name}</span>
                <span class="item-qty">${item.qty}</span>
                <span class="item-price">Rs.${item.total.toFixed(2)}</span>
              </div>
            `).join('')}
            <div class="dashed"></div>
            <div class="flex"><span>Subtotal:</span><span>Rs.${order.subtotal.toFixed(2)}</span></div>
            ${order.taxAmount > 0 ? `<div class="flex"><span>GST:</span><span>Rs.${order.taxAmount.toFixed(2)}</span></div>` : ''}
            ${order.discountAmount > 0 ? `<div class="flex"><span>Discount:</span><span>- Rs.${order.discountAmount.toFixed(2)}</span></div>` : ''}
            <div class="dashed"></div>
            <div class="flex bold" style="font-size: 18px;"><span>TOTAL:</span><span>Rs.${order.total.toFixed(2)}</span></div>
            <div class="dashed"></div>
            <div class="center bold" style="margin-top: 10px;">Thank you for visiting!</div>
          </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        alert("WhatsApp PDF sharing requires the native mobile app. Please use 'Print Receipt' and 'Save as PDF' on your browser for now.");
        return;
      }

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (isAvailable) {
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf', dialogTitle: 'Share Receipt' });
      } else {
        alert("Sharing is not available on your device.");
      }
    } catch (error) {
      alert("Error sharing PDF: " + error);
    }
  };

  if (isLoading && !currentOrder) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Generating Receipt...</Text>
      </SafeAreaView>
    );
  }

  if (error || !currentOrder) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Icon name="alert-circle-outline" size={48} color={COLORS.danger} />
        <Text style={styles.errorText}>{error || 'Invoice not found'}</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  const order = currentOrder as Order;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Actions */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Icon name="close" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Invoice Preview</Text>
        <TouchableOpacity onPress={handleShare} style={styles.iconBtn}>
          <Icon name="share-variant" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Receipt Container */}
        <View style={styles.receiptContainer}>
          <View style={styles.receiptPaper}>
            {/* Shop Details */}
            <View style={styles.shopHeader}>
              <Icon name="storefront" size={40} color={COLORS.text} style={{marginBottom: 8}} />
              <Text style={styles.shopName}>{shop?.name || 'My Kirana Shop'}</Text>
              <Text style={styles.shopAddress}>{shop?.address || 'Main Market, City'}</Text>
              {shop?.phone && <Text style={styles.shopDetails}>Ph: {shop.phone}</Text>}
              {shop?.gstNumber && <Text style={styles.shopDetails}>GSTIN: {shop.gstNumber}</Text>}
            </View>

            <View style={styles.dividerDashed} />

            {/* Bill Details */}
            <View style={styles.billDetails}>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Bill No:</Text>
                <Text style={styles.billValue}>{order.orderNumber}</Text>
              </View>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Date:</Text>
                <Text style={styles.billValue}>
                  {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </Text>
              </View>
              {order.customerName && (
                <View style={styles.billRow}>
                  <Text style={styles.billLabel}>Customer:</Text>
                  <Text style={styles.billValue}>{order.customerName}</Text>
                </View>
              )}
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Cashier:</Text>
                <Text style={styles.billValue}>{order.staffName || 'Admin'}</Text>
              </View>
            </View>

            <View style={styles.dividerDashed} />

            {/* Items Header */}
            <View style={styles.itemHeaderRow}>
              <Text style={[styles.itemHeader, {flex: 2}]}>Item</Text>
              <Text style={[styles.itemHeader, {flex: 1, textAlign: 'center'}]}>Qty</Text>
              <Text style={[styles.itemHeader, {flex: 1, textAlign: 'right'}]}>Amount</Text>
            </View>
            <View style={styles.dividerSolid} />

            {/* Items List */}
            {order.items.map((item: OrderItem, index: number) => (
              <View key={index} style={styles.itemRow}>
                <View style={{flex: 2}}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemRate}>₹{item.price.toFixed(2)}</Text>
                </View>
                <Text style={[styles.itemQty, {flex: 1, textAlign: 'center'}]}>{item.qty}</Text>
                <Text style={[styles.itemTotal, {flex: 1, textAlign: 'right'}]}>₹{item.total.toFixed(2)}</Text>
              </View>
            ))}

            <View style={styles.dividerSolid} />

            {/* Totals */}
            <View style={styles.totalsContainer}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Subtotal:</Text>
                <Text style={styles.totalValue}>₹{order.subtotal.toFixed(2)}</Text>
              </View>
              {order.taxAmount > 0 && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>GST:</Text>
                  <Text style={styles.totalValue}>₹{order.taxAmount.toFixed(2)}</Text>
                </View>
              )}
              {order.discountAmount > 0 && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Discount:</Text>
                  <Text style={styles.totalValue}>- ₹{order.discountAmount.toFixed(2)}</Text>
                </View>
              )}
            </View>

            <View style={styles.dividerDashed} />

            {/* Final Amount */}
            <View style={styles.finalAmountRow}>
              <Text style={styles.finalAmountLabel}>TOTAL</Text>
              <Text style={styles.finalAmountValue}>₹{order.total.toFixed(2)}</Text>
            </View>

            <View style={styles.dividerDashed} />

            {/* Payment Info */}
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentText}>Paid via {order.paymentMethod.toUpperCase()}</Text>
            </View>

            {/* Footer */}
            <View style={styles.receiptFooter}>
              <Text style={styles.footerText}>Thank you for visiting!</Text>
              <Text style={styles.footerText}>Please come again.</Text>
            </View>
            
          </View>
          
          {/* Jagged edge styling for receipt look */}
          <View style={styles.jaggedEdge} />
        </View>
      </ScrollView>

      {/* Action Footer */}
      <View style={styles.footer}>
        <Button 
          title="Print Receipt" 
          onPress={handlePrint} 
          size="lg"
          icon="printer"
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
  centerContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
  errorText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    marginVertical: SPACING.lg,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
  },
  iconBtn: {
    padding: SPACING.xs,
  },
  scrollContent: {
    padding: SPACING.md,
    alignItems: 'center',
  },
  receiptContainer: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  receiptPaper: {
    backgroundColor: '#FFFFFF', // True white for receipt
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  shopHeader: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  shopName: {
    fontFamily: 'monospace',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },
  shopAddress: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    marginTop: 4,
  },
  shopDetails: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  dividerDashed: {
    height: 1,
    borderWidth: 1,
    borderColor: '#000',
    borderStyle: 'dashed',
    marginVertical: SPACING.md,
    opacity: 0.3,
  },
  dividerSolid: {
    height: 1,
    backgroundColor: '#000',
    marginVertical: SPACING.sm,
    opacity: 0.5,
  },
  billDetails: {
    gap: 4,
  },
  billRow: {
    flexDirection: 'row',
  },
  billLabel: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#333',
    width: 80,
  },
  billValue: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#000',
    flex: 1,
  },
  itemHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemHeader: {
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  itemName: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#000',
  },
  itemRate: {
    fontFamily: 'monospace',
    fontSize: 10,
    color: '#666',
  },
  itemQty: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#000',
  },
  itemTotal: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#000',
  },
  totalsContainer: {
    gap: 4,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 20,
  },
  totalLabel: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#333',
    width: 80,
    textAlign: 'right',
  },
  totalValue: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#000',
    width: 80,
    textAlign: 'right',
  },
  finalAmountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  finalAmountLabel: {
    fontFamily: 'monospace',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  finalAmountValue: {
    fontFamily: 'monospace',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  paymentInfo: {
    alignItems: 'center',
    marginVertical: SPACING.sm,
  },
  paymentText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#000',
    fontWeight: 'bold',
  },
  receiptFooter: {
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  footerText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  jaggedEdge: {
    height: 10,
    width: '100%',
    backgroundColor: '#FFFFFF',
    // CSS to create jagged effect for Web
    // background: linear-gradient(-45deg, transparent 5px, white 0), linear-gradient(45deg, transparent 5px, white 0);
    // background-size: 10px 10px;
  },
  footer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});

export default InvoicePreviewScreen;
