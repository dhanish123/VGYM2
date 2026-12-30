import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { UserDTO } from '@vgym/shared';
import { mobileApi } from '../api/client';
import { Icon } from '../components/Icon';
import { useToast } from '../components/ToastProvider';
import { COLORS } from '../theme';

const bgBanner = require('../../assets/bg2.jpg');

interface Props {
  onLoginSuccess: (user: UserDTO) => void;
}

export const LoginScreen: React.FC<Props> = ({ onLoginSuccess }) => {
  const toast = useToast();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('vgym@example.com');
  const [password, setPassword] = useState('Password123');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      if (mode === 'login') {
        const result = await mobileApi.login(email.trim(), password);
        toast.success('Welcome back!');
        // Pass user with role info to properly navigate
        onLoginSuccess(result.user);
      } else if (mode === 'register') {
        await mobileApi.register({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || undefined,
          membershipType: 'basic',
        });
        toast.success('Account created! Please sign in.');
        setMode('login');
      } else {
        const res = await mobileApi.forgotPassword(email.trim());
        toast.success(res.message);
        setMode('login');
      }
    } catch (err) {
      const msg = (err as Error).message || 'Unable to connect to server';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={bgBanner} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.title}>
              {mode === 'login'
                ? 'Welcome to VGym'
                : mode === 'register'
                ? 'Create Your Account'
                : 'Forgot Password'}
            </Text>
            <Text style={styles.subtitle}>
              {mode === 'login'
                ? 'Sign in to continue to your fitness journey'
                : mode === 'register'
                ? 'Join VGym and start your transformation'
                : 'Enter your email to receive a reset link'}
            </Text>

            {mode === 'login' && (
              <Text style={styles.demoText}>
                Demo login — Email: <Text style={styles.demoBold}>vgym@example.com</Text>, Password:{' '}
                <Text style={styles.demoBold}>Password123</Text>
              </Text>
            )}

            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {mode === 'register' && (
              <>
                <Text style={styles.label}>First Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="John"
                  placeholderTextColor={COLORS.muted}
                  value={firstName}
                  onChangeText={setFirstName}
                />
                <Text style={styles.label}>Last Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Doe"
                  placeholderTextColor={COLORS.muted}
                  value={lastName}
                  onChangeText={setLastName}
                />
                <Text style={styles.label}>Phone</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+91 9876543210"
                  placeholderTextColor={COLORS.muted}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </>
            )}

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            {mode !== 'forgot' && (
              <>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordWrap}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Minimum 6 characters"
                    placeholderTextColor={COLORS.muted}
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <Pressable
                    onPress={() => setShowPassword((v) => !v)}
                    style={styles.eyeBtn}
                  >
                    <Icon
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={18}
                      color={COLORS.muted}
                    />
                  </Pressable>
                </View>
              </>
            )}

            {mode === 'login' && (
              <View style={styles.rowBetween}>
                <Pressable
                  style={styles.rememberRow}
                  onPress={() => setRemember((r) => !r)}
                >
                  <View style={[styles.checkbox, remember && styles.checkboxActive]}>
                    {remember && <Icon name="checkmark" size={12} color={COLORS.white} />}
                  </View>
                  <Text style={styles.rememberText}>Remember me</Text>
                </Pressable>
                <Pressable onPress={() => { setError(null); setMode('forgot'); }}>
                  <Text style={styles.linkText}>Forgot password?</Text>
                </Pressable>
              </View>
            )}

            <Pressable style={styles.button} onPress={handleSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.buttonText}>
                  {mode === 'login'
                    ? 'Sign In'
                    : mode === 'register'
                    ? 'Create Account'
                    : 'Send Reset Link'}
                </Text>
              )}
            </Pressable>

            <View style={styles.footerRow}>
              {mode === 'login' ? (
                <Pressable onPress={() => { setError(null); setMode('register'); }}>
                  <Text style={styles.footerText}>
                    New here? <Text style={styles.linkText}>Create an account</Text>
                  </Text>
                </Pressable>
              ) : (
                <Pressable onPress={() => { setError(null); setMode('login'); }}>
                  <Text style={styles.footerText}>
                    Already have an account? <Text style={styles.linkText}>Sign In</Text>
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#000' },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: 'rgba(15, 17, 24, 0.82)',
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.accent,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#d8dee9',
    textAlign: 'center',
    marginBottom: 6,
  },
  demoText: {
    fontSize: 12,
    color: '#b8c2d0',
    textAlign: 'center',
    marginBottom: 18,
    lineHeight: 18,
  },
  demoBold: { color: COLORS.white, fontWeight: '700' },
  errorBox: {
    backgroundColor: 'rgba(230, 57, 70, 0.18)',
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  errorText: { color: '#ff8a8a', fontSize: 13, textAlign: 'center' },
  label: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    backgroundColor: 'rgba(10, 12, 18, 0.72)',
    color: COLORS.white,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    fontSize: 14,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 12, 18, 0.72)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    marginBottom: 14,
  },
  passwordInput: {
    flex: 1,
    color: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  eyeBtn: { paddingHorizontal: 14, paddingVertical: 12 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: '#0d6efd',
    borderColor: '#0d6efd',
  },
  rememberText: { color: '#d8dee9', fontSize: 13 },
  linkText: { color: COLORS.accent, fontWeight: '600', fontSize: 13 },
  button: {
    backgroundColor: '#b82935',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  footerRow: { marginTop: 18, alignItems: 'center' },
  footerText: { color: '#d8dee9', fontSize: 13 },
});
