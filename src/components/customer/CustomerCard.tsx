import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Customer } from '../../types/customer.types';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { formatCurrency, formatPhone } from '../../utils/formatters';
import Avatar from '../common/Avatar';

interface CustomerCardProps {
  customer: Customer;
  onPress: () => void;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onPress }) => {
  const hasOutstanding = customer.outstandingBalance > 0;

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      <Avatar name={customer.name} size={44} />

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {customer.name}
        </Text>
        <Text style={styles.phone}>{formatPhone(customer.phone)}</Text>
      </View>

      <View style={styles.right}>
        {hasOutstanding ? (
          <>
            <Text style={styles.balanceLabel}>Outstanding</Text>
            <Text style={styles.balance}>
              {formatCurrency(customer.outstandingBalance)}
            </Text>
          </>
        ) : (
          <Text style={styles.clear}>✓ Clear</Text>
        )}
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  info: {
    flex: 1,
    marginLeft: spacing.md,
  },
  name: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: 2,
  },
  phone: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  right: {
    alignItems: 'flex-end',
    marginRight: spacing.sm,
  },
  balanceLabel: {
    fontSize: 10,
    color: colors.textMuted,
    marginBottom: 2,
  },
  balance: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.danger,
  },
  clear: {
    fontSize: fontSizes.sm,
    color: colors.success,
    fontWeight: fontWeights.semibold,
  },
  arrow: {
    fontSize: fontSizes.xl,
    color: colors.textMuted,
  },
});

export default CustomerCard;
