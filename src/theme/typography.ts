import { TextStyle } from 'react-native';

export const FONT_SIZE = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  display: 32,
  hero: 40,
};

export const FONT_WEIGHT: Record<string, TextStyle['fontWeight']> = {
  thin: '100',
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
};

export const LINE_HEIGHT = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
};

export const TYPOGRAPHY = {
  h1: {
    fontSize: FONT_SIZE.display,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: FONT_SIZE.display * 1.2,
    letterSpacing: -1,
  } as TextStyle,
  h2: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    lineHeight: FONT_SIZE.xxxl * 1.2,
    letterSpacing: -0.5,
  } as TextStyle,
  h3: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: FONT_SIZE.xxl * 1.3,
    letterSpacing: -0.3,
  } as TextStyle,
  h4: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: FONT_SIZE.xl * 1.3,
    letterSpacing: -0.2,
  } as TextStyle,
  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: FONT_SIZE.lg * 1.4,
    letterSpacing: 0.1,
  } as TextStyle,
  body: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: FONT_SIZE.base * 1.5,
    letterSpacing: 0.2,
  } as TextStyle,
  bodySmall: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: FONT_SIZE.md * 1.5,
    letterSpacing: 0.2,
  } as TextStyle,
  caption: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: FONT_SIZE.sm * 1.5,
    letterSpacing: 0.3,
  } as TextStyle,
  label: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
    lineHeight: FONT_SIZE.sm * 1.4,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  } as TextStyle,
  overline: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  } as TextStyle,
  currency: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.5,
  } as TextStyle,
  currencyLarge: {
    fontSize: FONT_SIZE.display,
    fontWeight: FONT_WEIGHT.extrabold,
    letterSpacing: -1,
  } as TextStyle,
};

export const fontSizes = FONT_SIZE;
export const fontWeights = FONT_WEIGHT;
