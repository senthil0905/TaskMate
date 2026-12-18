import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../config/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'taskmate_token';
const USER_KEY = 'taskmate_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // true while checking stored auth

  // ─── On mount: restore persisted session ─────────────────────────────────
  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const storedToken = await SecureStore.getItemAsync(TOKEN_KEY);
      const storedUser = await AsyncStorage.getItem(USER_KEY);
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.warn('AuthContext: could not restore session', e);
    } finally {
      setLoading(false);
    }
  }

  // ─── Login ────────────────────────────────────────────────────────────────
  async function login(email, password) {
    const res = await API.post('/auth/login', { email, password });
    const { token: newToken, user: newUser } = res.data;
    await SecureStore.setItemAsync(TOKEN_KEY, newToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }

  // ─── Register ─────────────────────────────────────────────────────────────
  async function register(name, email, password) {
    await API.post('/auth/register', { name, email, password });
    // After registration, auto-login
    return login(email, password);
  }

  // ─── Forgot Password ──────────────────────────────────────────────────────
  async function forgotPassword(email) {
    await API.post('/auth/forgot-password', { email });
  }

  // ─── Reset Password ───────────────────────────────────────────────────────
  async function resetPassword(token, password, confirmPassword) {
    await API.post('/auth/reset-password', { token, password, confirmPassword });
  }

  // ─── Logout ───────────────────────────────────────────────────────────────
  async function logout() {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await AsyncStorage.removeItem(USER_KEY);
    } catch (e) {
      console.warn('AuthContext: logout cleanup error', e);
    } finally {
      // Always clear state even if storage cleanup fails
      setToken(null);
      setUser(null);
    }
  }

  // ─── Update cached user (used by ProfileScreen after profile edit) ────────
  async function updateCachedUser(updatedUser) {
    const merged = { ...user, ...updatedUser };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(merged));
    setUser(merged);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, forgotPassword, resetPassword, logout, updateCachedUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
