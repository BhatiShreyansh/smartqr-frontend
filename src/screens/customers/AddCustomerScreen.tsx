import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import { useAppDispatch } from '../../store/hooks';
import { createCustomer } from '../../store/slices/customerSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAppTheme } from '../../hooks/useAppTheme';


const AddCustomerScreen = ({ navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const dispatch = useAppDispatch();
  
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [balanceType, setBalanceType] = useState<'credit' | 'advance'>('credit'); // credit = they owe us

  const handleSave = async () => {
    let outstandingBalance = Number(openingBalance) || 0;
    if (balanceType === 'advance') outstandingBalance = -outstandingBalance;

    try {
      await dispatch(createCustomer({
        name,
        phone,
        address,
        outstandingBalance,
      })).unwrap();
      
      navigation.goBack();
    } catch (error: any) {
      alert(error || 'Failed to create customer');
    }
  };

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
        <Text style={styles.headerTitle}>Add New Customer</Text>
        <View style={{ width: 24 }} /> {/* Spacer */}
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personal Details</Text>
            
            <Input 
              label="Customer Name"
              placeholder="e.g. Ramesh Kumar"
              value={name}
              onChangeText={setName}
              required
            />
            
            <Input 
              label="Phone Number"
              placeholder="10-digit mobile number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              required
            />
            
            <Input 
              label="Address (Optional)"
              placeholder="e.g. Sector 14, Main Road"
              value={address}
              onChangeText={setAddress}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Khata Opening Balance</Text>
            
            <Input 
              label="Amount (₹)"
              placeholder="0.00"
              value={openingBalance}
              onChangeText={setOpeningBalance}
              keyboardType="numeric"
            />
            
            <View style={styles.balanceTypeContainer}>
              <TouchableOpacity 
                style={[
                  styles.balanceTypeBtn, 
                  balanceType === 'credit' && styles.balanceTypeActiveCredit
                ]}
                onPress={() => setBalanceType('credit')}
              >
                <Icon 
                  name="arrow-down-circle" 
                  size={20} 
                  color={balanceType === 'credit' ? COLORS.white : COLORS.danger} 
                />
                <Text style={[
                  styles.balanceTypeText,
                  balanceType === 'credit' && { color: COLORS.white }
                ]}>You will give (Udhaar)</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.balanceTypeBtn, 
                  balanceType === 'advance' && styles.balanceTypeActiveAdvance
                ]}
                onPress={() => setBalanceType('advance')}
              >
                <Icon 
                  name="arrow-up-circle" 
                  size={20} 
                  color={balanceType === 'advance' ? COLORS.white : COLORS.success} 
                />
                <Text style={[
                  styles.balanceTypeText,
                  balanceType === 'advance' && { color: COLORS.white }
                ]}>You got (Advance)</Text>
              </TouchableOpacity>
            </View>
          </View>
          
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button 
          title="Save Customer" 
          onPress={handleSave} 
          size="lg"
          disabled={!name || !phone}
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
  scrollContent: {
    padding: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
  },
  balanceTypeContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  balanceTypeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.surfaceLight,
  },
  balanceTypeActiveCredit: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  balanceTypeActiveAdvance: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  balanceTypeText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.text,
    fontWeight: '500',
  },
  footer: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
});

export default AddCustomerScreen;
