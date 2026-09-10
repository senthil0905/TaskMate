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
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { Typography, Spacing } from '../../theme';
import { validateRegisterForm } from '../../utils/validators';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { colors, isDark } = useTheme();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleRegister() {
    const formErrors = validateRegisterForm(form);
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim().toLowerCase(), form.password);
    } catch (err) {
      Alert.alert('Registration Failed', err.message || 'Could not create account');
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
        <LinearGradient
          colors={['#6C63FF', '#8B83FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.logoCircle}>
            <Feather name="user-plus" size={36} color="#FFFFFF" />
          </View>
          <Text style={styles.heroTitle}>Create Account</Text>
          <Text style={styles.heroSub}>Join TaskMate today</Text>
        </LinearGradient>

        <View style={[styles.form, { backgroundColor: colors.surface }]}>
          <Input
            label="Full Name"
            value={form.name}
            onChangeText={(v) => update('name', v)}
            placeholder="John Doe"
            autoCapitalize="words"
            leftIcon={<Feather name="user" size={18} color={colors.textTertiary} />}
            error={errors.name}
          />
          <Input
            label="Email"
            value={form.email}
            onChangeText={(v) => update('email', v)}
            placeholder="you@example.com"
            keyboardType="email-address"
            leftIcon={<Feather name="mail" size={18} color={colors.textTertiary} />}
            error={errors.email}
          />
          <Input
            label="Password"
            value={form.password}
            onChangeText={(v) => update('password', v)}
            placeholder="At least 6 characters"
            secureTextEntry
            leftIcon={<Feather name="lock" size={18} color={colors.textTertiary} />}
            error={errors.password}
          />
          <Input
            label="Confirm Password"
            value={form.confirmPassword}
            onChangeText={(v) => update('confirmPassword', v)}
            placeholder="Repeat your password"
            secureTextEntry
            leftIcon={<Feather name="shield" size={18} color={colors.textTertiary} />}
            error={errors.confirmPassword}
          />

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            style={styles.btn}
          />

          <View style={styles.footer}>
            <Text style={[Typography.styles.caption, { color: colors.textSecondary }]}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={[Typography.styles.captionMedium, { color: colors.primary }]}>
                Sign in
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
    paddingHorizontal: Spacing.screenHorizontal,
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
  btn: {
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
});
