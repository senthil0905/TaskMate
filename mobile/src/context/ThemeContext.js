import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../theme/colors';

const ThemeContext = createContext(null);
const THEME_KEY = 'taskmate_theme';

export function ThemeProvider({ children }) {
  const deviceScheme = useColorScheme(); // 'light' | 'dark' | null
  const [themeMode, setThemeMode] = useState('system'); // 'light' | 'dark' | 'system'

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((stored) => {
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        setThemeMode(stored);
      }
    });
  }, []);

  // Resolved scheme: 'light' or 'dark'
  const scheme =
    themeMode === 'system' ? (deviceScheme ?? 'light') : themeMode;

  const colors = Colors[scheme];
  const isDark = scheme === 'dark';

  async function setTheme(mode) {
    setThemeMode(mode);
    await AsyncStorage.setItem(THEME_KEY, mode);
  }

  return (
    <ThemeContext.Provider value={{ colors, isDark, themeMode, setTheme, scheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
