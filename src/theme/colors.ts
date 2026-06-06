const commonColors = {
  // Primary brand colors (Deep Purple / Navy)
  primary: '#6C63FF', // Deep Purple
  primaryDark: '#4A42CC', 
  primaryLight: '#8A84FF', 

  // Secondary
  secondary: '#1E1B4B', // Navy Blue
  secondaryDark: '#111827', // Gray 900

  // Accent / Success
  accent: '#10B981', // Emerald 500
  accentDark: '#059669', // Emerald 600

  // Warning
  warning: '#F59E0B', // Amber 500
  warningLight: '#FEF3C7', // Amber 100

  // Danger
  danger: '#EF4444', // Red 500
  dangerLight: '#FEE2E2', // Red 100

  // Static
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // Status colors
  success: '#10B981',
  error: '#EF4444',
  info: '#3B82F6',

  // Payment specific
  cashGreen: '#059669',
  upiBlue: '#6C63FF', // Deep Purple for UPI
  cardPurple: '#7C3AED',
  creditOrange: '#EA580C',

  // Gradients (Premium Gradients)
  gradientPrimary: ['#6C63FF', '#1E1B4B'] as [string, string], // Purple to Navy
  gradientSuccess: ['#10B981', '#059669'] as [string, string],
  gradientWarning: ['#F59E0B', '#D97706'] as [string, string],
  gradientDanger: ['#EF4444', '#DC2626'] as [string, string],
  gradientInfo: ['#3B82F6', '#2563EB'] as [string, string],
  
  // Card Gradients
  gradientCard1: ['#6C63FF', '#4A42CC'] as [string, string], // Solid Purple
  gradientCard2: ['#1E1B4B', '#111827'] as [string, string], // Solid Navy
  gradientCard3: ['#10B981', '#059669'] as [string, string], // Solid Emerald
  gradientDark: ['#111827', '#1F2937'] as [string, string], // Dark Gray
};

export const lightColors = {
  ...commonColors,
  isDark: false,
  
  // Background layers (Crisp Light Theme)
  primaryBg: '#F3F4F6', // Very Light Gray for app bg
  background: '#F3F4F6', // App background (Light Gray)
  surface: '#FFFFFF', // Pure white (Cards, Modals, Headers)
  surfaceLight: '#F9FAFB', // Off-white sections
  surfaceMid: '#E5E7EB', // Dividers / Alt rows

  // Borders
  border: '#E5E7EB', // Gray 200
  borderLight: '#F3F4F6', // Gray 100

  // Text
  text: '#111827', // Gray 900 (Main text)
  textSecondary: '#6B7280', // Gray 500 (Subtitles, labels)
  textMuted: '#9CA3AF', // Gray 400 (Placeholders)
  textDisabled: '#D1D5DB', // Gray 300
};

export const darkColors = {
  ...commonColors,
  isDark: true,

  // Background layers (Dark Theme)
  primaryBg: '#0F0E17',
  background: '#0F0E17',
  surface: '#1A1929',
  surfaceLight: '#252438',
  surfaceMid: '#2E2C4A',

  // Borders
  border: '#2E2C4A',
  borderLight: '#1A1929',

  // Text
  text: '#FFFFFE',
  textSecondary: '#A7A9BE',
  textMuted: '#6B7280',
  textDisabled: '#4B5563',
};

// Keep COLORS as an alias to lightColors for backward compatibility during the refactor
export const COLORS = lightColors;
export const colors = lightColors;

export type ThemeColors = typeof lightColors;
