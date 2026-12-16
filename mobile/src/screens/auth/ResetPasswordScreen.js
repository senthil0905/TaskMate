import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { Typography, Spacing } from '../../theme';

export default function ResetPasswordScreen({ navigation, route }) {
  const { resetPassword } = useAuth();
  const { colors, isDark } = useTheme();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [token, setToken] = useState('');

  useEffect(() => {
    // Get token from route params (direct param or from URL)
    const tokenFromParams = route.params?.token;
    if (tokenFromParams) {
      setToken(tokenFromParams);
      return;
    }
    // Fallback: parse from URL string if passed as url param
    const url = route.params?.url || '';
    const tokenMatch = url.match(/[?&]token=([^&]+)/);
    if (tokenMatch && tokenMatch[1]) {
      setToken(decodeURIComponent(tokenMatch[1]));
    }
  }, [route.params]);

  function update(field, value) {
    if (field === 'password') setPassword(value);
    if (field === 'confirmPassword') setConfirmPassword(value);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate() {
    const newErrors = {};
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'At least 6 characters';
    if (!confirmPassword) newErrors.confirmPassword = 'Confirm password';
    else if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    if (!token) {
      Alert.alert('Error', 'Invalid or missing reset token');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, password, confirmPassword);
      Alert.alert(
        'Success',
        'Password reset successful! You can now login with your new password.',
        [{ text: 'Login', onPress: () => navigation.navigate('Login') }]
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero header */}
        <View style={[styles.hero, styles.glassCard]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.logoCircle}>
            <Feather name="unlock" size={36} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.heroTitle}>Reset Password</Text>
          <Text style={styles.heroSub}>Enter your new password below</Text>
        </View>

        {/* Form */}
        <View style={[styles.form, { backgroundColor: colors.surface }]}>
          <Input
            label="New Password"
            value={password}
            onChangeText={(v) => update('password', v)}
            placeholder="At least 6 characters"
            secureTextEntry={!showPassword}
            leftIcon={<Feather name="lock" size={18} color={colors.textTertiary} />}
            error={errors.password}
            rightIcon={
              <Feather
                name={showPassword ? 'eye-off' : 'eye'}
                size={18}
                color={colors.textTertiary}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
          />

          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={(v) => update('confirmPassword', v)}
            placeholder="Repeat your password"
            secureTextEntry={!showPassword}
            leftIcon={<Feather name="shield" size={18} color={colors.textTertiary} />}
            error={errors.confirmPassword}
          />

          <Button
            title="Reset Password"
            onPress={handleSubmit}
            loading={loading}
            style={styles.submitBtn}
          />

          <View style={styles.footer}>
            <Text style={[Typography.styles.caption, { color: colors.textSecondary }]}>
              Remember your password?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={[Typography.styles.captionMedium, { color: colors.primary }]}>
                Back to Login
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  hero: {
    paddingTop: 60,
    paddingBottom: 44,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  backBtn: {
    position: 'absolute',
    top: 54,
    left: 24,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  heroSub: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  form: {
    flex: 1,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -24,
    padding: 28,
    paddingTop: 32,
  },
  submitBtn: {
    width: '100%',
    marginTop: 4,
    marginBottom: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
};