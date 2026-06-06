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
  TextInput,
  useWindowDimensions,
  Image,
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
import { loginThunk, googleLoginThunk } from '../../store/slices/authSlice';
import { validationRules } from '../../utils/validators';
import { auth } from '../../config/firebase';
import { GoogleAuthProvider, signInWithPopup, signInWithCredential } from 'firebase/auth';
import { useAppTheme } from '../../hooks/useAppTheme';


type LoginNavProp = StackNavigationProp<AuthStackParamList, 'Login'>;

interface LoginForm {
  phone: string;
  password: string;
}

const LoginScreen: React.FC = () => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const navigation = useNavigation<LoginNavProp>();
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(s => s.auth);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ defaultValues: { phone: '', password: '' } });

  const onSubmit = async (data: LoginForm) => {
    const result = await dispatch(loginThunk(data));
    if (loginThunk.rejected.match(result)) {
      Alert.alert('Login Failed', result.payload as string);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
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
        colors={[COLORS.background.surface]}
        style={StyleSheet.absoluteFillObject}
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 40, 60), paddingBottom: insets.bottom + 120 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoImageContainer}>
            <Image 
              source={require('../../../assets/icon.png')} 
              style={styles.logoImage} 
              resizeMode="contain" 
            />
          </View>
          <Text style={styles.appName}>SmartQR ERP</Text>
          <Text style={styles.tagline}>Manage your billing, smartly.</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.heading}>Welcome Back</Text>
          <Text style={styles.subheading}>Login to your account to continue</Text>

          {/* Hidden inputs to trick Chrome Autofill */}
          {Platform.OS === 'web' && (
            <View style={{ height: 0, width: 0, overflow: 'hidden', opacity: 0 }}>
              <TextInput tabIndex={-1} autoComplete="username" value="" />
              <TextInput tabIndex={-1} autoComplete="current-password" secureTextEntry value="" />
            </View>
          )}

          <Controller
            control={control}
            name="phone"
            rules={validationRules.phone}
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="Mobile Number"
                placeholder="Enter 10-digit number"
                keyboardType="phone-pad"
                maxLength={10}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.phone?.message}
                required
                theme="light"
                leftIcon={<Text style={styles.countryCode}>+91</Text>}
                containerStyle={styles.lightInputContainer}
                autoComplete="off"
                importantForAutofill="no"
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            rules={validationRules.password}
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label="Password"
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                required
                theme="light"
                rightIcon={<Icon name={showPassword ? 'eye-off' : 'eye'} size={20} color="#6B7280" />}
                onRightIconPress={() => setShowPassword(p => !p)}
                containerStyle={styles.lightInputContainer}
                autoComplete="off"
                importantForAutofill="no"
              />
            )}
          />

          <View style={styles.forgotRow}>
            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            <Button
              title="Login securely"
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              size="lg"
              fullWidth
              style={styles.primaryBtn}
              customGradient={['#6C63FF', '#1E1B4B']}
            />
          </View>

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
              {googleLoading ? 'Connecting...' : 'Continue with Google'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Don't have a shop yet? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}>Create Shop</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          🔒 Secure & Encrypted Connection
        </Text>
      </ScrollView>
    </View>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scrollView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  logoImageContainer: {
    width: 100,
    height: 100,
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 5,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 24,
  },
  logoImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
  },
  appName: { fontSize: 32, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  tagline: { fontSize: 16, color: COLORS.textSecondary, marginTop: 8 },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 5,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  heading: { fontSize: 24, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  subheading: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 30 },
  countryCode: { fontSize: 16, fontWeight: '600', color: COLORS.primary },
  lightInputContainer: { marginBottom: 20 },
  forgotRow: { alignItems: 'flex-end', marginBottom: 30 },
  forgotText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  buttonRow: { flexDirection: 'row', width: '100%' },
  primaryBtn: { borderRadius: 16 },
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
  registerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  registerText: { fontSize: 15, color: COLORS.textSecondary },
  registerLink: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  footer: {
    textAlign: 'center',
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginTop: 'auto',
  },
});

export default LoginScreen;
