import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { fontSizes, fontWeights } from '../../theme/typography';
import Button from '../../components/common/Button';
import { authApi } from '../../api/auth.api';

type OTPRouteProp = RouteProp<AuthStackParamList, 'OTP'>;

const OTP_LENGTH = 6;

const OTPScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<OTPRouteProp>();
  const { phone } = route.params;
  const insets = useSafeAreaInsets();

  const [otp, setOtp] = useState<string[]>(new Array(OTP_LENGTH).fill(''));
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChange = (val: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = val.slice(-1); // only last digit
    setOtp(newOtp);

    if (val && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when last digit entered
    if (index === OTP_LENGTH - 1 && val) {
      handleVerify([...newOtp].join(''));
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (code?: string) => {
    const otpCode = code ?? otp.join('');
    if (otpCode.length < OTP_LENGTH) {
      Alert.alert('Error', 'Please enter the complete 6-digit OTP');
      return;
    }
    setIsLoading(true);
    try {
      await authApi.verifyOTP(phone, otpCode);
      Alert.alert('Success', 'Phone verified successfully!');
      navigation.goBack();
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      Alert.alert('Error', axiosError.response?.data?.message ?? 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setCanResend(false);
    setResendTimer(30);
    try {
      await authApi.sendOTP(phone);
      Alert.alert('Success', 'OTP sent again!');
      const timer = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      Alert.alert('Error', 'Failed to resend OTP');
      setCanResend(true);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.emojiIcon}>📱</Text>
        <Text style={styles.heading}>Verify Phone</Text>
        <Text style={styles.subheading}>
          Enter the 6-digit code sent to{'\n'}
          <Text style={styles.phone}>+91 {phone}</Text>
        </Text>

        {/* OTP Boxes */}
        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={ref => { inputRefs.current[index] = ref; }}
              style={[
                styles.otpBox,
                digit ? styles.otpBoxFilled : undefined,
              ]}
              value={digit}
              onChangeText={val => handleChange(val, index)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              keyboardType="numeric"
              maxLength={1}
              selectTextOnFocus
              selectionColor={colors.primary}
            />
          ))}
        </View>

        <Button
          title="Verify OTP"
          onPress={() => handleVerify()}
          loading={isLoading}
          disabled={otp.join('').length < OTP_LENGTH}
          fullWidth
          size="lg"
          style={styles.verifyBtn}
        />

        {/* Resend */}
        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          {canResend ? (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendLink}>Resend OTP</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.resendTimer}>
              Resend in {resendTimer}s
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  backIcon: {
    color: colors.text,
    fontSize: fontSizes.xl,
  },
  content: {
    flex: 1,
    alignItems: 'center',
  },
  emojiIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  heading: {
    fontSize: fontSizes['3xl'],
    fontWeight: fontWeights.black,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subheading: {
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  phone: {
    color: colors.primary,
    fontWeight: fontWeights.semibold,
  },
  otpRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLight,
    textAlign: 'center',
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  otpBoxFilled: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '15',
  },
  verifyBtn: {
    width: '100%',
  },
  resendRow: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  resendText: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },
  resendLink: {
    color: colors.primary,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
  },
  resendTimer: {
    color: colors.textMuted,
    fontSize: fontSizes.sm,
  },
});

export default OTPScreen;
