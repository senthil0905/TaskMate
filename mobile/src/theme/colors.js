// ============================================
// TaskMate Mobile — Black & Light Gray Theme
// ============================================
// Pure black base with light gray surfaces
// Minimal accent for primary actions only

export const Colors = {
  // Single theme (dark) - Black & Light Gray
  dark: {
    // Primary accent (single accent color for CTAs)
    primary: '#8B83FF',           // Purple accent for primary actions
    primaryDark: '#6C63FF',
    primaryLight: '#A49FFF',
    primaryGhost: 'rgba(139, 131, 255, 0.12)',

    // Backgrounds - Pure black base
    background: '#000000',        // Pure black base
    surface: '#0D0D0D',           // Near black for cards
    surfaceElevated: '#1A1A1A',   // Light gray for elevated surfaces
    card: '#141414',              // Card background

    // Text - White to light gray scale
    text: '#FFFFFF',              // Pure white for primary text
    textSecondary: '#B3B3B3',     // Light gray for secondary text
    textTertiary: '#808080',      // Medium gray for tertiary
    textInverse: '#000000',       // Black for on-accent text

    // Borders & dividers - Subtle grays
    border: '#2A2A2A',            // Subtle border
    borderLight: '#1F1F1F',       // Very subtle
    divider: '#1A1A1A',           // Divider lines

    // Status colors (minimal, only for feedback)
    success: '#10B981',
    successLight: 'rgba(16, 185, 129, 0.1)',
    warning: '#F59E0B',
    warningLight: 'rgba(245, 158, 11, 0.1)',
    error: '#EF4444',
    errorLight: 'rgba(239, 68, 68, 0.1)',
    info: '#3B82F6',
    infoLight: 'rgba(59, 130, 246, 0.1)',

    // Priority colors (match web)
    priorityHigh: '#EF4444',
    priorityMedium: '#F59E0B',
    priorityLow: '#10B981',

    // Tab bar
    tabBar: '#000000',
    tabBarBorder: '#1A1A1A',
    tabBarActive: '#8B83FF',
    tabBarInactive: '#555555',

    // Input
    inputBackground: '#1A1A1A',
    inputBorder: '#2A2A2A',
    inputText: '#FFFFFF',
    inputPlaceholder: '#666666',

    // Misc
    shadow: 'rgba(0, 0, 0, 0.5)',
    overlay: 'rgba(0, 0, 0, 0.7)',
    skeleton: '#1A1A1A',
  },

  // Light theme (for completeness - grayscale)
  light: {
    primary: '#6C63FF',
    primaryDark: '#5A52D5',
    primaryLight: '#8B83FF',
    primaryGhost: 'rgba(108, 99, 255, 0.08)',

    // Backgrounds - White base with light grays
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceElevated: '#F5F5F5',
    card: '#FFFFFF',

    // Text - Black to dark gray scale
    text: '#0A0A0A',
    textSecondary: '#525252',
    textTertiary: '#737373',
    textInverse: '#FFFFFF',

    // Borders & dividers
    border: '#E5E5E5',
    borderLight: '#F5F5F5',
    divider: '#F0F0F0',

    // Status colors
    success: '#10B981',
    successLight: 'rgba(16, 185, 129, 0.1)',
    warning: '#F59E0B',
    warningLight: 'rgba(245, 158, 11, 0.1)',
    error: '#EF4444',
    errorLight: 'rgba(239, 68, 68, 0.1)',
    info: '#3B82F6',
    infoLight: 'rgba(59, 130, 246, 0.1)',

    // Priority colors
    priorityHigh: '#EF4444',
    priorityMedium: '#F59E0B',
    priorityLow: '#10B981',

    // Tab bar
    tabBar: '#FFFFFF',
    tabBarBorder: '#E5E5E5',
    tabBarActive: '#6C63FF',
    tabBarInactive: '#A3A3A3',

    // Input
    inputBackground: '#F5F5F5',
    inputBorder: '#E5E5E5',
    inputText: '#0A0A0A',
    inputPlaceholder: '#A3A3A3',

    // Misc
    shadow: 'rgba(0, 0, 0, 0.08)',
    overlay: 'rgba(0, 0, 0, 0.5)',
    skeleton: '#E5E5E5',
  },
};