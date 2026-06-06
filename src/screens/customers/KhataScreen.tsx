import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import { useAppSelector } from '../../store/hooks';
import Button from '../../components/common/Button';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useAppTheme } from '../../hooks/useAppTheme';


const KhataScreen = ({ route, navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const { customer } = route.params;
  const { khataTransactions } = useAppSelector((state) => state.customer);
  
  // Filter for this customer (in prototype, they might all be here)
  const customerTransactions = khataTransactions.filter(t => t.customerId === customer._id);

  const isCredit = customer.outstandingBalance > 0;
  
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
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{customer.name}</Text>
          <Text style={styles.headerSubtitle}>{customer.phone}</Text>
        </View>
        <TouchableOpacity style={styles.moreBtn}>
          <Icon name="dots-vertical" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Balance Summary Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>
          {isCredit ? 'You will give (Udhaar)' : 'You got (Advance)'}
        </Text>
        <Text style={[styles.balanceAmount, { color: isCredit ? COLORS.danger : COLORS.success }]}>
          {formatCurrency(Math.abs(customer.outstandingBalance))}
        </Text>
        
        <View style={styles.actionButtons}>
          <Button 
            title="You Gave ₹" 
            variant="danger" 
            style={styles.actionBtn}
            onPress={() => {}} 
          />
          <View style={{ width: SPACING.md }} />
          <Button 
            title="You Got ₹" 
            variant="success" 
            style={styles.actionBtn}
            onPress={() => {}} 
          />
        </View>
      </View>

      {/* Transactions List */}
      <View style={styles.transactionsContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transactions</Text>
        </View>

        <FlatList 
          data={customerTransactions}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.transactionItem}>
              <View style={styles.txIcon}>
                <Icon 
                  name={item.type === 'credit' ? 'arrow-down-left' : 'arrow-up-right'} 
                  size={20} 
                  color={item.type === 'credit' ? COLORS.danger : COLORS.success} 
                />
              </View>
              <View style={styles.txDetails}>
                <Text style={styles.txDescription}>{item.description}</Text>
                <Text style={styles.txDate}>{formatDate(item.createdAt)}</Text>
              </View>
              <View style={styles.txAmountContainer}>
                <Text style={[
                  styles.txAmount,
                  { color: item.type === 'credit' ? COLORS.danger : COLORS.success }
                ]}>
                  {item.type === 'credit' ? '-' : '+'}{formatCurrency(item.amount)}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Icon name="history" size={48} color={COLORS.borderLight} />
              <Text style={styles.emptyTitle}>No Transactions</Text>
            </View>
          }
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
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    padding: SPACING.xs,
    marginRight: SPACING.md,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  moreBtn: {
    padding: SPACING.xs,
  },
  balanceCard: {
    margin: SPACING.md,
    padding: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.md,
  },
  balanceLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  balanceAmount: {
    ...TYPOGRAPHY.h1,
    fontWeight: 'bold',
    marginBottom: SPACING.lg,
  },
  actionButtons: {
    flexDirection: 'row',
    width: '100%',
  },
  actionBtn: {
    flex: 1,
  },
  transactionsContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    ...SHADOW.sm,
  },
  sectionHeader: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  sectionTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  txDetails: {
    flex: 1,
  },
  txDescription: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    marginBottom: 2,
  },
  txDate: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  txAmountContainer: {
    alignItems: 'flex-end',
  },
  txAmount: {
    ...TYPOGRAPHY.title,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xxl,
  },
  emptyTitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
});

export default KhataScreen;
