import { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, useToast, DismissKeyboard } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { authApi } from '../api';
import { AuthScreenWrapper } from '../components/AuthScreenWrapper';
import type { AuthStackParamList } from '../../../types';

const OTP_LENGTH = 6;

export function VerifyOTPScreen() {
  const route = useRoute<RouteProp<AuthStackParamList, 'VerifyOTP'>>();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const theme = colors[useThemeStore((s) => s.scheme)];
  const toast = useToast();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const handleVerify = async () => {
    if (otp.length !== OTP_LENGTH) return;
    setLoading(true);
    try {
      await authApi.verifyOTP(route.params.email, otp);
      navigation.navigate('ResetPassword', { email: route.params.email, otp });
    } catch {
      toast.show({ message: 'Invalid or expired OTP', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DismissKeyboard>
      <AuthScreenWrapper
        title="Verify OTP"
        subtitle={`Enter the 6-digit code sent to ${route.params.email}`}
        showBack
        onBack={() => navigation.goBack()}
      >
        <View style={{ gap: spacing.xl, alignItems: 'center' }}>
          <TextInput
            ref={inputRef}
            value={otp}
            onChangeText={(v) => {
              const digits = v.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH);
              setOtp(digits);
              if (digits.length === OTP_LENGTH) {
                setTimeout(() => handleVerify(), 300);
              }
            }}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
            autoFocus
          />
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {Array.from({ length: OTP_LENGTH }).map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => inputRef.current?.focus()}
                style={{
                  width: 48, height: 56, borderRadius: 14,
                  backgroundColor: otp[i] ? theme.primary + '15' : theme.input,
                  borderWidth: otp[i] ? 1.5 : 1,
                  borderColor: otp[i] ? theme.primary : theme.border,
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Text style={{
                  fontSize: 24, fontWeight: '700',
                  color: otp[i] ? theme.primary : theme.textSecondary,
                }}>
                  {otp[i] ?? ''}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button title="Verify OTP" onPress={handleVerify} loading={loading} disabled={otp.length !== OTP_LENGTH} />

          <TouchableOpacity
            onPress={async () => {
              try {
                await authApi.forgotPassword(route.params.email);
                toast.show({ message: 'OTP resent', type: 'success' });
              } catch {
                toast.show({ message: 'Failed to resend', type: 'error' });
              }
            }}
          >
            <Text style={[typography.captionBold, { color: theme.primary }]}>Resend OTP</Text>
          </TouchableOpacity>
        </View>
      </AuthScreenWrapper>
    </DismissKeyboard>
  );
}
