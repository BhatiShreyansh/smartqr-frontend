import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import Input from '../common/Input';
import Button from '../common/Button';

interface StockAdjustmentModalProps {
  visible: boolean;
  onClose: () => void;
  onAddStock: (quantity: number) => void;
  productName: string;
  currentStock: number;
}

const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
  visible,
  onClose,
  onAddStock,
  productName,
  currentStock,
}) => {
  const [quantity, setQuantity] = useState('');

  const handleAdd = () => {
    const qty = parseInt(quantity, 10);
    if (!isNaN(qty) && qty > 0) {
      onAddStock(qty);
      setQuantity('');
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Add Stock</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Icon name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.productName}>{productName}</Text>
          <Text style={styles.currentStock}>Current Stock: {currentStock}</Text>

          <View style={styles.inputContainer}>
            <Input
              label="Quantity to Add"
              placeholder="e.g. 10"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="number-pad"
              autoFocus
            />
          </View>

          <View style={styles.actions}>
            <Button
              title="Cancel"
              onPress={onClose}
              variant="ghost"
              style={styles.actionBtn}
            />
            <View style={{ width: SPACING.md }} />
            <Button
              title="Add Stock"
              onPress={handleAdd}
              disabled={!quantity || isNaN(parseInt(quantity, 10)) || parseInt(quantity, 10) <= 0}
              style={styles.actionBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    ...SHADOW.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  productName: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  currentStock: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  inputContainer: {
    marginBottom: SPACING.xl,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionBtn: {
    flex: 1,
  },
});

export default StockAdjustmentModal;
