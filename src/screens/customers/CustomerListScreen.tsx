import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { fetchCustomers, deleteCustomer } from '../../store/slices/customerSlice';
import Input from '../../components/common/Input';
import { formatCurrency } from '../../utils/formatters';
import { useAppTheme } from '../../hooks/useAppTheme';


const CustomerListScreen = ({ navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const [searchQuery, setSearchQuery] = useState('');
  const { customers } = useAppSelector((state) => state.customer);
  const dispatch = useAppDispatch();
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<any>(null);

  const confirmDelete = (customer: any) => {
    setCustomerToDelete(customer);
    setDeleteModalVisible(true);
  };

  const handleDelete = () => {
    if (customerToDelete) {
      dispatch(deleteCustomer(customerToDelete._id));
      setDeleteModalVisible(false);
      setCustomerToDelete(null);
    }
  };

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchCustomers({ reset: true }));
    }, [dispatch])
  );

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone.includes(searchQuery)
  );

  const renderCustomer = ({ item }: { item: any }) => {
    // If outstandingBalance > 0, customer owes us (you will receive/credit)
    // If outstandingBalance < 0, we owe customer (advance/debit)
    const isCredit = item.outstandingBalance > 0;
    const isAdvance = item.outstandingBalance < 0;
    
    return (
      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('Khata', { customer: item })}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.phone}>{item.phone}</Text>
        </View>
        <View style={styles.balanceInfo}>
          <Text style={[
            styles.balanceAmount, 
            isCredit ? styles.creditText : (isAdvance ? styles.advanceText : null)
          ]}>
            {formatCurrency(Math.abs(item.outstandingBalance))}
          </Text>
          <Text style={styles.balanceLabel}>
            {isCredit ? 'Due (Udhaar)' : (isAdvance ? 'Advance' : 'Settled')}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.deleteBtn}
          onPress={() => confirmDelete(item)}
        >
          <Icon name="trash-can-outline" size={24} color={COLORS.danger} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Customers & Khata</Text>
          <TouchableOpacity 
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddCustomer')}
          >
            <Icon name="account-plus" size={20} color={COLORS.white} />
            <Text style={styles.addBtnText}>Add New</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.searchContainer}>
          <Input 
            placeholder="Search by name or phone..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Icon name="magnify" size={24} color={COLORS.textSecondary} />}
          />
        </View>
      </View>

      {/* List */}
      <FlatList 
        data={filteredCustomers}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        renderItem={renderCustomer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="account-group" size={64} color={COLORS.borderLight} />
            <Text style={styles.emptyTitle}>No customers found</Text>
            <Text style={styles.emptySubtitle}>Add your regular customers here to manage their Udhaar (Khata).</Text>
          </View>
        }
      />

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <Icon name="alert-circle-outline" size={48} color={COLORS.danger} />
            </View>
            <Text style={styles.modalTitle}>Delete Customer?</Text>
            <Text style={styles.modalText}>
              Are you sure you want to delete <Text style={{fontWeight: 'bold', color: COLORS.text}}>{customerToDelete?.name}</Text>? This action cannot be undone and will remove all their Khata records.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalCancelBtn]} 
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.modalDeleteBtn]} 
                onPress={handleDelete}
              >
                <Text style={styles.modalDeleteBtnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.xs,
  },
  addBtnText: {
    ...TYPOGRAPHY.label,
    color: COLORS.white,
  },
  searchContainer: {
    marginBottom: 0,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight + '33', // faint primary
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  avatarText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryDark,
  },
  info: {
    flex: 1,
  },
  name: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
    marginBottom: 2,
  },
  phone: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  balanceInfo: {
    alignItems: 'flex-end',
  },
  balanceAmount: {
    ...TYPOGRAPHY.h4,
    color: COLORS.textMuted,
  },
  creditText: {
    color: COLORS.danger, // You owe me
  },
  advanceText: {
    color: COLORS.success, // I owe you
  },
  balanceLabel: {
    ...TYPOGRAPHY.overline,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  deleteBtn: {
    padding: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    marginTop: SPACING.xxxl,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginTop: SPACING.lg,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    ...SHADOW.lg,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.danger + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  modalText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    width: '100%',
  },
  modalBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  modalCancelBtn: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  modalCancelBtnText: {
    ...TYPOGRAPHY.title,
    color: COLORS.textSecondary,
  },
  modalDeleteBtn: {
    backgroundColor: COLORS.danger,
  },
  modalDeleteBtnText: {
    ...TYPOGRAPHY.title,
    color: COLORS.white,
  },
});

export default CustomerListScreen;
