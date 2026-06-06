import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import { formatCurrency } from '../../utils/formatters';

interface BillSummaryProps {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  itemCount: number;
}

const Divider = () => <View style={styles.divider} />;

const Row: React.FC<{
  label: string;
  value: string;
  bold?: boolean;
  color?: string;
  labelColor?: string;
}> = ({ label, value, bold, color, labelColor }) => (
  <View style={styles.row}>
    <Text
      style={[
        styles.label,
        bold && styles.bold,
        labelColor ? { color: labelColor } : undefined,
      ]}
    >
      {label}
    </Text>
    <Text
      style={[
        styles.value,
        bold && styles.bold,
        color ? { color } : undefined,
      ]}
    >
      {value}
    </Text>
  </View>
);

const BillSummary: React.FC<BillSummaryProps> = ({
  subtotal,
  discountAmount,
  taxAmount,
  totalAmount,
  itemCount,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Bill Summary</Text>
      <Divider />
      <Row label={`Subtotal (${itemCount} items)`} value={formatCurrency(subtotal)} />
      {taxAmount > 0 && (
        <Row
          label="GST"
          value={`+ ${formatCurrency(taxAmount)}`}
          color={colors.textSecondary}
        />
      )}
      {discountAmount > 0 && (
        <Row
          label="Discount"
          value={`− ${formatCurrency(discountAmount)}`}
          color={colors.accent}
          labelColor={colors.accent}
        />
      )}
      <Divider />
      <Row
        label="Total"
        value={formatCurrency(totalAmount)}
        bold
        color={colors.primary}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heading: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 3,
  },
  label: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  value: {
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  bold: {
    fontWeight: fontWeights.bold,
    fontSize: fontSizes.base,
  },
});

export default BillSummary;
