import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontSizes } from '../../theme/typography';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'primary' | 'muted';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
  size?: 'sm' | 'md';
  dot?: boolean;
}

const badgeColors: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: colors.success + '22', text: colors.success },
  warning: { bg: colors.warning + '22', text: colors.warning },
  danger: { bg: colors.danger + '22', text: colors.danger },
  info: { bg: colors.upiBlue + '22', text: colors.upiBlue },
  primary: { bg: colors.primary + '22', text: colors.primary },
  muted: { bg: colors.border, text: colors.textMuted },
};

const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  style,
  size = 'md',
  dot = false,
}) => {
  const { bg, text } = badgeColors[variant];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bg },
        size === 'sm' && styles.small,
        style,
      ]}
    >
      {dot && <View style={[styles.dot, { backgroundColor: text }]} />}
      <Text style={[styles.label, { color: text }, size === 'sm' && styles.labelSmall]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs - 2,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  small: {
    paddingVertical: 2,
    paddingHorizontal: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  label: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  labelSmall: {
    fontSize: 10,
  },
});

export default Badge;
