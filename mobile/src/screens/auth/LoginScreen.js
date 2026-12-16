import React, { useState } from 'react';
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
import { validateLoginForm } from '../../utils/validators';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { colors, isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    const formErrors = validateLoginForm({ email, password });
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      // Navigation happens automatically via AppNavigator when user state changes
    } catch (err) {
      Alert.alert('Login Failed', err.message || 'Invalid email or password');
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
        {/* Hero gradient header */}
        <View style={[styles.hero, styles.glassCard]}>
          <View style={styles.logoCircle}>
            {/* Dark mode toggle */}
            <TouchableOpacity onPress={() => setTheme(isDark ? 'light' : 'dark')} style={styles.themeToggle}>
              <Feather name={isDark ? 'sun' : 'moon'} size={24} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
            <Feather name="check-circle" size={40} color="#FFFFFF" />
          </View>
          <Text style={styles.heroTitle}>TaskMate</Text>
          <Text style={styles.heroSub}>Your personal productivity companion</Text>
        

        {/* Form */}
        <View style={[styles.form, { backgroundColor: colors.surface }]}>
          <Text style={[Typography.styles.sectionTitle, { color: colors.text, marginBottom: 4 }]}>
            Welcome back!
          </Text>
          <Text style={[Typography.styles.caption, { color: colors.textSecondary, marginBottom: 28 }]}>
            Sign in to continue
          </Text>

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoComplete="email"
            leftIcon={<Feather name="mail" size={18} color={colors.textTertiary} />}
            error={errors.email}
          />

          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            leftIcon={<Feather name="lock" size={18} color={colors.textTertiary} />}
            error={errors.password}
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginBtn}
          />

          <TouchableOpacity
            style={styles.forgotPasswordBtn}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={[Typography.styles.captionMedium, { color: colors.primary }]}>
              Forgot Password?
            </Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={[Typography.styles.caption, { color: colors.textSecondary }]}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={[Typography.styles.captionMedium, { color: colors.primary }]}>
                Sign up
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
    paddingTop: 80,
    paddingBottom: 50,
    alignItems: 'center',
    paddingHorizontal: Spacing.screenHorizontal,
  },
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: Spacing.screenHorizontal,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  themeToggle: { position: 'absolute', top: 10, right: 10 },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 6,
  },
  form: {
    flex: 1,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -24,
    padding: 28,
    paddingTop: 32,
  },
  loginBtn: {
    width: '100%',
    marginTop: 4,
    marginBottom: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  forgotPasswordBtn: {
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
    paddingVertical: 4,
  },
});
