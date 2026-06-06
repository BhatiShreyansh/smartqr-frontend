import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { AuthStackParamList } from '../../navigation/types';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAppDispatch } from '../../store/hooks';
import { forgotPasswordThunk, resetPasswordThunk } from '../../store/slices/authSlice';
import { validationRules } from '../../utils/validators';
import { useAppTheme } from '../../hooks/useAppTheme';


type ForgotNavProp = StackNavigationProp<AuthStackParamList, 'ForgotPassword'>;

interface ForgotForm {
  phone: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

const ForgotPasswordScreen: React.FC = () => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const navigation = useNavigation<ForgotNavProp>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  
  const [step, setStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<ForgotForm>({
    defaultValues: {
      phone: '',
      otp: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSendOtp = async (data: ForgotForm) => {
    const valid = await trigger(['phone']);
    if (!valid) return;

    setIsLoading(true);
    const result = await dispatch(forgotPasswordThunk(data.phone));
    setIsLoading(false);

    if (forgotPasswordThunk.fulfilled.match(result)) {
      setStep(2);
    } else {
      Alert.alert('Error', result.payload as string);
    }
  };

  const onResetPassword = async (data: ForgotForm) => {
    setIsLoading(true);
    const result = await dispatch(
      resetPasswordThunk({
        phone: data.phone,
        otp: data.otp,
        newPassword: data.newPassword,
      })
    );
    setIsLoading(false);

    if (resetPasswordThunk.fulfilled.match(result)) {
      Alert.alert('Success', 'Your password has been reset successfully.', [
        { text: 'Login Now', onPress: () => navigation.navigate('Login') }
      ]);
    } else {
      Alert.alert('Error', result.payload as string);
    }
  };

  return (
    <View style={[styles.root, Platform.OS === 'web' && { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }]}>
      <ScrollView
        style={{ flex: 1, height: '100%' }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + SPACING.lg, paddingBottom: insets.bottom + 120 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => step === 2 ? setStep(1) : navigation.goBack()} style={styles.backBtn}>
            <Icon name="arrow-left" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={styles.logoMini}>
            <Text style={styles.appName}>Reset Password</Text>
          </View>
          <View style={styles.backBtn} /> {/* spacer */}
        </View>

        <View style={styles.formCard}>
          {step === 1 ? (
            <>
              <View style={styles.iconContainer}>
                <Icon name="lock-reset" size={48} color={COLORS.primary} />
              </View>
              <Text style={styles.heading}>Forgot Password?</Text>
              <Text style={styles.subheading}>
                Enter your registered mobile number and we'll send you an OTP to reset your password.
              </Text>

              <Controller
                control={control}
                name="phone"
                rules={validationRules.phone}
                render={({ field: { value, onChange, onBlur } }) => (
                  <Input 
                    label="Mobile Number" 
                    placeholder="10-digit mobile number" 
                    keyboardType="phone-pad" 
                    maxLength={10} 
                    value={value} 
                    onChangeText={onChange} 
                    onBlur={onBlur} 
                    error={errors.phone?.message} 
                    required 
                    leftIcon={<Text style={styles.cc}>+91</Text>} 
                  />
                )}
              />

              <Button 
                title="Send OTP" 
                onPress={handleSubmit(onSendOtp)} 
                loading={isLoading} 
                size="lg" 
                style={{marginTop: SPACING.md}} 
              />
            </>
          ) : (
            <>
              <View style={styles.iconContainer}>
                <Icon name="shield-check" size={48} color={COLORS.success} />
              </View>
              <Text style={styles.heading}>Verify OTP</Text>
              <Text style={styles.subheading}>
                Enter the OTP sent to {getValues('phone')} and create a new password.
                (Hint: Use 123456 for testing)
              </Text>

              <Controller
                control={control}
                name="otp"
                rules={{ required: 'OTP is required', minLength: { value: 6, message: 'OTP must be 6 digits' } }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <Input 
                    label="Enter OTP" 
                    placeholder="6-digit OTP" 
                    keyboardType="number-pad" 
                    maxLength={6} 
                    value={value} 
                    onChangeText={onChange} 
                    onBlur={onBlur} 
                    error={errors.otp?.message} 
                    required 
                  />
                )}
              />

              <Controller
                control={control}
                name="newPassword"
                rules={validationRules.password}
                render={({ field: { value, onChange, onBlur } }) => (
                  <Input 
                    label="New Password" 
                    placeholder="Min 6 characters" 
                    secureTextEntry={!showPassword} 
                    value={value} 
                    onChangeText={onChange} 
                    onBlur={onBlur} 
                    error={errors.newPassword?.message} 
                    required 
                    rightIcon={<Icon name={showPassword ? 'eye-off' : 'eye'} size={20} color={COLORS.textSecondary} />} 
                    onRightIconPress={() => setShowPassword(p => !p)} 
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                rules={{
                  required: 'Please confirm your new password',
                  validate: val => val === getValues('newPassword') || 'Passwords do not match'
                }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <Input 
                    label="Confirm New Password" 
                    placeholder="Repeat new password" 
                    secureTextEntry={!showPassword} 
                    value={value} 
                    onChangeText={onChange} 
                    onBlur={onBlur} 
                    error={errors.confirmPassword?.message} 
                    required 
                  />
                )}
              />

              <Button 
                title="Reset Password" 
                onPress={handleSubmit(onResetPassword)} 
                loading={isLoading} 
                size="lg" 
                style={{marginTop: SPACING.md}} 
              />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flexGrow: 1, paddingHorizontal: SPACING.lg, paddingBottom: 100 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.xl },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.borderLight },
  logoMini: { alignItems: 'center' },
  appName: { ...TYPOGRAPHY.h3, color: COLORS.text },
  formCard: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.xl, padding: SPACING.xl, borderWidth: 1, borderColor: COLORS.borderLight, marginBottom: SPACING.xl, ...SHADOW.md },
  iconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.surfaceLight, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: SPACING.lg },
  heading: { ...TYPOGRAPHY.h2, color: COLORS.text, marginBottom: 8, textAlign: 'center' },
  subheading: { ...TYPOGRAPHY.body, color: COLORS.textSecondary, marginBottom: SPACING.xl, textAlign: 'center', lineHeight: 22 },
  cc: { ...TYPOGRAPHY.title, color: COLORS.primary },
});

export default ForgotPasswordScreen;
