import React, { createContext, useContext } from 'react';
import { Colors } from '../theme/colors';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // Always use dark theme (black & light gray)
  const colors = Colors.dark;
  const isDark = true;

  return (
    <ThemeContext.Provider value={{ colors, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
