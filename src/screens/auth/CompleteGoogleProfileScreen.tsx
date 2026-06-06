import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthStackParamList } from '../../navigation/types';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAppDispatch } from '../../store/hooks';
import { googleCompleteRegistrationThunk } from '../../store/slices/authSlice';
import { validationRules } from '../../utils/validators';
import { useAppTheme } from '../../hooks/useAppTheme';


type CompleteProfileRouteProp = RouteProp<AuthStackParamList, 'CompleteGoogleProfile'>;

interface CompleteForm {
  phone: string;
  shopName: string;
}

const CompleteGoogleProfileScreen: React.FC = () => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const navigation = useNavigation<any>();
  const route = useRoute<CompleteProfileRouteProp>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);

  const { uid, email, name } = route.params;

  const { control, handleSubmit, formState: { errors } } = useForm<CompleteForm>({
    defaultValues: { phone: '', shopName: '' },
  });

  const onSubmit = async (data: CompleteForm) => {
    setLoading(true);
    const payload = {
      uid,
      email,
      name,
      phone: data.phone,
      shopName: data.shopName,
      shopAddress: 'Updated later',
      businessType: 'retail',
    };

    const result = await dispatch(googleCompleteRegistrationThunk(payload));
    setLoading(false);

    if (googleCompleteRegistrationThunk.rejected.match(result)) {
      if (Platform.OS === 'web') window.alert('Registration Failed: ' + result.payload);
      else Alert.alert('Registration Failed', result.payload as string);
    }
  };

  return (
    <View style={[styles.root, Platform.OS === 'web' && { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }]}>
      <LinearGradient
        colors={['#E0E7FF', '#F3F4F6']}
        style={StyleSheet.absoluteFillObject}
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: Math.max(insets.top + 40, 60), paddingBottom: insets.bottom + 120 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.linkedBadge}>
            <Icon name="check-circle" size={20} color="#10B981" style={{ marginRight: 6 }} />
            <Text style={styles.linkedText}>Google Account Linked</Text>
          </View>
          <Text style={styles.profileName}>{name}</Text>
          <Text style={styles.profileEmail}>{email}</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.heading}>Complete Your Shop</Text>
          <Text style={styles.subheading}>Just two more details needed to setup your billing dashboard.</Text>

          <Controller
            control={control}
            name="phone"
            rules={validationRules.phone}
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="Mobile Number"
                placeholder="10-digit mobile"
                keyboardType="phone-pad"
                maxLength={10}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.phone?.message}
                required
                theme="light"
                leftIcon={<Text style={styles.cc}>+91</Text>}
              />
            )}
          />

          <Controller
            control={control}
            name="shopName"
            rules={{ required: 'Shop name is required' }}
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="Shop Name"
                placeholder="e.g. Sharma General Store"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.shopName?.message}
                required
                theme="light"
                leftIcon={<Icon name="storefront-outline" size={20} color="#6B7280" />}
              />
            )}
          />

          <Button
            title="Finish Setup & Login"
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            size="lg"
            fullWidth
            style={{ marginTop: 20, borderRadius: 16 }}
            customGradient={['#6C63FF', '#1E1B4B']}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F4F6' },
  scroll: { flexGrow: 1, paddingHorizontal: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 30 },
  linkedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primaryLight + '44',
    marginBottom: SPACING.xl,
  },
  googleInfoText: {
    marginLeft: SPACING.md,
  },
  googleName: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
  },
  googleEmail: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});

export default CompleteGoogleProfileScreen;
