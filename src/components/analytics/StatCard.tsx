import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import { useAppTheme } from '../../hooks/useAppTheme';


interface StatCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: string;
  gradient: [string, string];
}

export const StatCard = ({ title, value, icon: Icon, trend, gradient }: StatCardProps) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  return (
    <LinearGradient colors={gradient} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <View style={styles.header}>
        <View style={styles.iconBg}>
          <Icon size={24} color={COLORS.white} strokeWidth={2} />
        </View>
        {trend && (
          <View style={styles.trendBadge}>
            <Text style={styles.trendText}>{trend}</Text>
          </View>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>
    </LinearGradient>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    minHeight: 120,
    ...SHADOW.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  iconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  trendText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  content: {
    marginTop: 'auto',
  },
  value: {
    ...TYPOGRAPHY.h2,
    color: COLORS.white,
    marginBottom: 2,
  },
  title: {
    ...TYPOGRAPHY.bodySmall,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
});
