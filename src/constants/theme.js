import { colors } from './colors';

export const typography = {
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 32,
    hero: 42,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    heavy: '800',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 9999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
};

export function getTheme(mode = 'light') {
  const isDark = mode === 'dark';
  return {
    isDark,
    colors: {
      primary: colors.primary,
      primaryLight: colors.primaryLight,
      accent: colors.accent,
      danger: colors.danger,
      warning: colors.warning,
      success: colors.success,
      income: colors.income,
      expense: colors.expense,
      background: isDark ? colors.dark.background : colors.background,
      surface: isDark ? colors.dark.surface : colors.surface,
      surfaceLight: isDark ? colors.dark.surfaceLight : colors.borderLight,
      border: isDark ? colors.dark.border : colors.border,
      borderLight: isDark ? colors.dark.borderLight : colors.borderLight,
      textPrimary: isDark ? colors.dark.textPrimary : colors.textPrimary,
      textSecondary: isDark ? colors.dark.textSecondary : colors.textSecondary,
      textMuted: isDark ? colors.dark.textMuted : colors.textMuted,
      textWhite: colors.textWhite,
    },
    typography,
    spacing,
    radius,
    shadows,
  };
}
