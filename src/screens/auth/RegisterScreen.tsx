import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthStackParamList } from '../../navigation/types';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { registerThunk, googleLoginThunk } from '../../store/slices/authSlice';
import { validationRules } from '../../utils/validators';
import { auth } from '../../config/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useAppTheme } from '../../hooks/useAppTheme';


type RegisterNavProp = StackNavigationProp<AuthStackParamList, 'Register'>;

interface RegisterForm {
  name: string;
  phone: string;
  password: string;
  confirmPassword: string;
  shopName: string;
  shopAddress: string;
  city: string;
}

const STEPS = ['Personal Info', 'Shop Details'];

const RegisterScreen: React.FC = () => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const navigation = useNavigation<RegisterNavProp>();
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(s => s.auth);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    control,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<RegisterForm>({
    defaultValues: {
      name: '',
      phone: '',
      password: '',
      confirmPassword: '',
      shopName: '',
      shopAddress: '',
      city: '',
    },
  });

  const goNext = async () => {
    const valid = await trigger(step === 0
      ? ['name', 'phone', 'password', 'confirmPassword']
      : ['shopName']);
    if (valid) setStep(1);
  };

  const onSubmit = async (data: RegisterForm) => {
    const result = await dispatch(
      registerThunk({
        ownerName: data.name,
        phone: data.phone,
        password: data.password,
        shopName: data.shopName,
        shopAddress: data.shopAddress || 'Not Provided',
        shopPhone: data.phone,
      } as any),
    );
    if (registerThunk.rejected.match(result)) {
      Alert.alert('Registration Failed', result.payload as string);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Get the ID token from Google
      const idToken = await result.user.getIdToken();
      
      const loginRes = await dispatch(googleLoginThunk(idToken));
      
      if (googleLoginThunk.fulfilled.match(loginRes)) {
        const resData = loginRes.payload.data;
        if (resData.requireDetails) {
          navigation.navigate('CompleteGoogleProfile', {
            uid: resData.tempData.uid,
            email: resData.tempData.email,
            name: resData.tempData.name,
          });
        }
      } else {
        if (Platform.OS === 'web') window.alert('Google Auth Failed: ' + loginRes.payload);
        else Alert.alert('Google Auth Failed', loginRes.payload as string);
      }
    } catch (error: any) {
      console.error(error);
      if (Platform.OS === 'web') window.alert('Error: ' + error.message);
      else Alert.alert('Google Auth Error', error.message || 'Something went wrong');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <View style={[styles.root, Platform.OS === 'web' && { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }]}>
      <LinearGradient
        colors={['#E0E7FF', '#F3F4F6']} // Very light purple/blue to white/gray
        style={StyleSheet.absoluteFillObject}
      />
      <ScrollView
        style={{ flex: 1, height: '100%' }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: Math.max(insets.top + 20, 40), paddingBottom: insets.bottom + 120 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
          <View style={styles.headerRow}>
            {step === 1 ? (
              <TouchableOpacity onPress={() => setStep(0)} style={styles.backBtn}>
                <Icon name="arrow-left" size={24} color="#111827" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Icon name="close" size={24} color="#111827" />
              </TouchableOpacity>
            )}
            <View style={styles.logoMini}>
              <Text style={styles.appName}>Create Shop</Text>
            </View>
            <View style={[styles.backBtn, { backgroundColor: 'transparent', borderWidth: 0 }]} />
          </View>

          <View style={styles.steps}>
            {STEPS.map((s, i) => (
              <View key={s} style={styles.stepItem}>
                <View
                  style={[
                    styles.stepDot,
                    i <= step && styles.stepDotActive,
                  ]}
                >
                  {i < step ? (
                    <Icon name="check" size={16} color="#FFFFFF" />
                  ) : (
                    <Text style={[styles.stepNum, i <= step && styles.stepNumActive]}>
                      {i + 1}
                    </Text>
                  )}
                </View>
                <Text style={[styles.stepLabel, i <= step && styles.stepLabelActive]}>
                  {s}
                </Text>
                {i < STEPS.length - 1 && (
                  <View style={[styles.stepLine, i < step && styles.stepLineActive]} />
                )}
              </View>
            ))}
          </View>

          <View style={styles.formCard}>
            {step === 0 ? (
              <>
                <Text style={styles.heading}>Owner Details</Text>
                <Text style={styles.subheading}>Let's start with your info</Text>

                <Controller
                  control={control}
                  name="name"
                  rules={{ required: 'Name is required', minLength: { value: 2, message: 'Too short' } }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input label="Full Name" placeholder="e.g. Ramesh Kumar" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.name?.message} required theme="light" />
                  )}
                />

                <Controller
                  control={control}
                  name="phone"
                  rules={validationRules.phone}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input label="Mobile Number" placeholder="10-digit mobile" keyboardType="phone-pad" maxLength={10} value={value} onChangeText={onChange} onBlur={onBlur} error={errors.phone?.message} required theme="light" leftIcon={<Text style={styles.cc}>+91</Text>} />
                  )}
                />

                <Controller
                  control={control}
                  name="password"
                  rules={validationRules.password}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input label="Password" placeholder="Min 6 characters" secureTextEntry={!showPassword} value={value} onChangeText={onChange} onBlur={onBlur} error={errors.password?.message} required theme="light" rightIcon={<Icon name={showPassword ? 'eye-off' : 'eye'} size={20} color="#6B7280" />} onRightIconPress={() => setShowPassword(p => !p)} />
                  )}
                />

                <Controller
                  control={control}
                  name="confirmPassword"
                  rules={validationRules.confirmPassword(getValues)}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input label="Confirm Password" placeholder="Repeat password" secureTextEntry={!showPassword} value={value} onChangeText={onChange} onBlur={onBlur} error={errors.confirmPassword?.message} required theme="light" />
                  )}
                />

                <Button title="Continue to Shop Details" onPress={goNext} size="lg" style={{marginTop: 20, borderRadius: 16}} customGradient={['#6C63FF', '#1E1B4B']} />

                <View style={styles.dividerContainer}>
                  <View style={styles.divider} />
                  <Text style={styles.dividerText}>OR</Text>
                  <View style={styles.divider} />
                </View>

                <TouchableOpacity
                  style={styles.googleBtn}
                  onPress={handleGoogleLogin}
                  disabled={googleLoading}
                >
                  <Icon name="google" size={22} color="#DB4437" />
                  <Text style={styles.googleBtnText}>
                    {googleLoading ? 'Connecting...' : 'Register with Google'}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.heading}>Shop Details</Text>
                <Text style={styles.subheading}>Almost done! Enter your shop details.</Text>

                <Controller
                  control={control}
                  name="shopName"
                  rules={{ required: 'Shop name is required' }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input label="Shop Name" placeholder="e.g. Sharma General Store" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.shopName?.message} required theme="light" leftIcon={<Icon name="storefront-outline" size={20} color="#6B7280" />} />
                  )}
                />

                <Controller
                  control={control}
                  name="shopAddress"
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input label="Full Address" placeholder="Shop address (optional)" value={value} onChangeText={onChange} onBlur={onBlur} theme="light" multiline numberOfLines={3} />
                  )}
                />

                <Controller
                  control={control}
                  name="city"
                  render={({ field: { value, onChange, onBlur } }) => (
                    <Input label="City" placeholder="City name (optional)" value={value} onChangeText={onChange} onBlur={onBlur} theme="light" />
                  )}
                />

                <Button title="Create Shop Account" onPress={handleSubmit(onSubmit)} loading={isLoading} size="lg" style={{marginTop: 20, borderRadius: 16}} customGradient={['#6C63FF', '#1E1B4B']} />
              </>
            )}
          </View>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have a shop? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Login here</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
    </View>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F4F6' },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 100 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E5E7EB', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  logoMini: { alignItems: 'center' },
  appName: { fontSize: 20, fontWeight: '800', color: '#111827' },
  steps: { flexDirection: 'row', alignItems: 'center', marginBottom: 30 },
  stepItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' },
  stepDotActive: { backgroundColor: '#6C63FF', borderColor: '#6C63FF', shadowColor: '#6C63FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  stepNum: { fontSize: 13, color: '#6B7280', fontWeight: '700' },
  stepNumActive: { color: '#FFFFFF' },
  stepLabel: { fontSize: 13, color: '#6B7280', marginLeft: 8 },
  stepLabelActive: { color: '#111827', fontWeight: '700' },
  stepLine: { flex: 1, height: 3, backgroundColor: '#E5E7EB', marginHorizontal: 8, borderRadius: 2 },
  stepLineActive: { backgroundColor: '#6C63FF' },
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 32, shadowColor: '#000', shadowOffset: { width: 0, height: 15 }, shadowOpacity: 0.05, shadowRadius: 30, elevation: 5, marginBottom: 30 },
  heading: { fontSize: 24, fontWeight: '700', color: '#111827', marginBottom: 6 },
  subheading: { fontSize: 15, color: '#6B7280', marginBottom: 30 },
  cc: { fontSize: 16, fontWeight: '600', color: '#6C63FF' },
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 40 },
  loginText: { fontSize: 15, color: '#6B7280' },
  loginLink: { fontSize: 15, fontWeight: '700', color: '#6C63FF' },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 25 },
  divider: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { fontSize: 13, fontWeight: '600', color: '#9CA3AF', paddingHorizontal: 15 },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DADCE0', // Official Google border color
    borderRadius: 16,
    height: 56,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  googleBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3C4043', // Official Google text color
    marginLeft: 12,
    letterSpacing: 0.2,
  },
});

export default RegisterScreen;
