import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { User, Store, ArrowLeft } from 'lucide-react-native';
import { SettingsStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { updateProfileThunk, updateShopThunk } from '../../store/slices/authSlice';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAppTheme } from '../../hooks/useAppTheme';


type EditProfileNavProp = StackNavigationProp<SettingsStackParamList, 'EditProfile'>;

interface EditForm {
  name: string;
  shopName: string;
  upiId: string;
}

const EditProfileScreen: React.FC = () => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const navigation = useNavigation<EditProfileNavProp>();
  const dispatch = useAppDispatch();
  const { user, shop, isLoading } = useAppSelector(state => state.auth);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<EditForm>({
    defaultValues: {
      name: user?.name || '',
      shopName: shop?.name || '',
      upiId: shop?.upiId || '',
    },
  });

  useEffect(() => {
    reset({
      name: user?.name || '',
      shopName: shop?.name || '',
      upiId: shop?.upiId || '',
    });
  }, [user, shop, reset]);

  const onSubmit = async (data: EditForm) => {
    let profileUpdated = false;
    let shopUpdated = false;

    try {
      if (data.name && data.name !== user?.name) {
        const res = await dispatch(updateProfileThunk(data.name));
        if (!updateProfileThunk.rejected.match(res)) profileUpdated = true;
      }

      if ((data.shopName && data.shopName !== shop?.name) || (data.upiId !== shop?.upiId)) {
        const res = await dispatch(updateShopThunk({ name: data.shopName, upiId: data.upiId }));
        if (!updateShopThunk.rejected.match(res)) shopUpdated = true;
      }

      if (profileUpdated || shopUpdated) {
        if (typeof window !== 'undefined') window.alert('Profile updated successfully!');
      }
      navigation.goBack();
    } catch (err) {
      console.error(err);
      if (typeof window !== 'undefined') window.alert('Update Failed');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color={COLORS.text} strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconBg}>
              <User size={20} color={COLORS.primary} strokeWidth={2.5} />
            </View>
            <Text style={styles.sectionTitle}>Owner Details</Text>
          </View>
          
          <Controller
            control={control}
            name="name"
            rules={{ required: 'Name is required', minLength: { value: 2, message: 'Too short' } }}
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="Full Name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.name?.message}
                placeholder="e.g. Aman Chail"
              />
            )}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconBg}>
              <Store size={20} color={COLORS.primary} strokeWidth={2.5} />
            </View>
            <Text style={styles.sectionTitle}>Shop Details</Text>
          </View>
          
          <Controller
            control={control}
            name="shopName"
            rules={{ required: 'Shop Name is required', minLength: { value: 2, message: 'Too short' } }}
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="Shop Name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.shopName?.message}
                placeholder="e.g. Aman General Store"
              />
            )}
          />

          <Controller
            control={control}
            name="upiId"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="UPI ID (for payments)"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.upiId?.message}
                placeholder="e.g. 9876543210@paytm"
                containerStyle={{ marginTop: SPACING.md }}
              />
            )}
          />
        </View>

        <Button
          title="Save Changes"
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
          size="lg"
          style={styles.saveBtn}
        />
      </ScrollView>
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
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.lg,
    ...SHADOW.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
  },
  saveBtn: {
    marginTop: SPACING.xl,
  },
});

export default EditProfileScreen;
