// ============================================
// TaskMate Mobile — Typography Scale
// ============================================

export const Typography = {
  // Font families (system defaults — fast, no font loading)
  fontFamily: {
    regular: undefined,   // System default (San Francisco on iOS, Roboto on Android)
    medium: undefined,
    bold: undefined,
  },

  // Size scale
  size: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    hero: 40,
  },

  // Line height multipliers
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Font weights
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    heavy: '800',
  },

  // Preset text styles
  styles: {
    heroTitle: {
      fontSize: 40,
      fontWeight: '800',
      letterSpacing: -0.5,
    },
    screenTitle: {
      fontSize: 28,
      fontWeight: '700',
      letterSpacing: -0.3,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '700',
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '600',
    },
    body: {
      fontSize: 15,
      fontWeight: '400',
      lineHeight: 22,
    },
    bodyMedium: {
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 22,
    },
    caption: {
      fontSize: 13,
      fontWeight: '400',
      lineHeight: 18,
    },
    captionMedium: {
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    tiny: {
      fontSize: 11,
      fontWeight: '400',
      lineHeight: 16,
    },
    button: {
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: 0.3,
    },
    buttonSmall: {
      fontSize: 14,
      fontWeight: '600',
    },
    tabLabel: {
      fontSize: 11,
      fontWeight: '600',
    },
  },
};
