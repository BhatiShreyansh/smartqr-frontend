import React, { useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Receipt, ScanBarcode, PackagePlus, Users, Settings, IndianRupee, TrendingUp, TrendingDown } from 'lucide-react-native';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import { StatCard } from '../../components/analytics/StatCard';
import { LinearGradient } from 'expo-linear-gradient';
import { analyticsApi } from '../../api/analytics.api';
import { formatCurrency } from '../../utils/formatters';
import { useAppTheme } from '../../hooks/useAppTheme';
import socketService from '../../services/socketService';


const DashboardScreen = ({ navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const { user, shop } = useAppSelector((state) => state.auth);
  const [refreshing, setRefreshing] = React.useState(false);
  const [dashboardData, setDashboardData] = React.useState<any>(null);
  const [itemSales, setItemSales] = React.useState<any[]>([]);
  const [totalItemSales, setTotalItemSales] = React.useState(0);
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const fetchData = async () => {
    try {
      const dateStr = currentDate.toISOString().split('T')[0];
      const [dashRes, salesRes] = await Promise.all([
        analyticsApi.getDashboard(dateStr),
        analyticsApi.getDailyItemSales(dateStr, 1, 10) // Top 10 for dashboard overview
      ]);
      setDashboardData(dashRes.data.data);
      setItemSales(salesRes.data.data.items || []);
      setTotalItemSales(salesRes.data.data.totalCount || 0);
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [currentDate])
  );

  // Live Socket Sync
  useEffect(() => {
    const handleNewOrder = () => {
      console.log('[Dashboard] Live Sync: New order received! Refreshing data...');
      fetchData();
    };

    socketService.on('newOrder', handleNewOrder);

    return () => {
      socketService.off('newOrder', handleNewOrder);
    };
  }, [currentDate]);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [currentDate]);

  const goToPreviousDay = () => {
    const prev = new Date(currentDate);
    prev.setDate(prev.getDate() - 1);
    setCurrentDate(prev);
  };

  const goToNextDay = () => {
    const next = new Date(currentDate);
    next.setDate(next.getDate() + 1);
    if (next <= new Date()) {
      setCurrentDate(next);
    }
  };

  const quickActions = [
    { icon: ScanBarcode, label: 'New Bill', route: 'BillingTab', color: COLORS.gradientSuccess },
    { icon: PackagePlus, label: 'Add Product', route: 'ProductsTab', color: COLORS.gradientPrimary },
    { icon: IndianRupee, label: 'Galla / Expense', route: 'ExpenseList', color: COLORS.gradientWarning },
    { icon: Users, label: 'Customers', route: 'CustomersTab', color: COLORS.gradientInfo },
    { icon: Settings, label: 'Settings', route: 'More', color: COLORS.gradientCard1 },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name || 'Admin'}</Text>
            <Text style={styles.shopName}>{shop?.name || 'My Shop'}</Text>
          </View>
          <TouchableOpacity 
            style={styles.avatarBtn} 
            onPress={() => navigation.navigate('More')}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(user?.name || 'A').charAt(0).toUpperCase()}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Stats Row */}
        <Text style={styles.sectionTitle}>Overview: {currentDate.toDateString() === new Date().toDateString() ? 'Today' : currentDate.toDateString()}</Text>
        <View style={styles.statsContainer}>
          <StatCard 
            title="Revenue" 
            value={formatCurrency(dashboardData?.today?.revenue || 0)} 
            icon={IndianRupee} 
            trend="" 
            gradient={COLORS.gradientPrimary} 
          />
          <StatCard 
            title="Expenses" 
            value={formatCurrency(dashboardData?.today?.expenses || 0)} 
            icon={TrendingDown} 
            trend="" 
            gradient={COLORS.gradientDanger} 
          />
          <StatCard 
            title="Net Profit" 
            value={formatCurrency(dashboardData?.today?.profit || 0)} 
            icon={TrendingUp} 
            trend="" 
            gradient={COLORS.gradientWarning} 
          />
        </View>

        {/* Item Sales List */}
        <View style={styles.alertsContainer}>
          <View style={styles.alertHeader}>
            <Text style={styles.sectionTitle}>Item Sales</Text>
            <View style={styles.dateNav}>
              <TouchableOpacity onPress={goToPreviousDay} style={styles.dateBtn}>
                <ChevronLeft size={24} color={COLORS.primary} strokeWidth={2.5} />
              </TouchableOpacity>
              <Text style={styles.dateText}>{currentDate.toLocaleDateString()}</Text>
              <TouchableOpacity onPress={goToNextDay} style={styles.dateBtn}>
                <ChevronRight size={24} color={COLORS.primary} strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          </View>
          
          {itemSales.length === 0 ? (
            <View style={styles.emptyState}>
              <Receipt size={40} color={COLORS.borderLight} strokeWidth={1.5} />
              <Text style={styles.emptyText}>No sales on this date</Text>
            </View>
          ) : (
            itemSales.map((item, idx) => (
              <View key={item._id || idx} style={styles.itemSaleRow}>
                <View style={styles.itemSaleLeft}>
                  <Text style={styles.itemSaleName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.itemSaleQty}>{item.qty} units sold</Text>
                </View>
                <View style={styles.itemSaleRight}>
                  <Text style={styles.itemSaleRevenue}>{formatCurrency(item.revenue)}</Text>
                  <Text style={styles.itemSaleProfit}>Profit: {formatCurrency(item.profit)}</Text>
                </View>
              </View>
            ))
          )}
          
          {totalItemSales > itemSales.length && (
            <TouchableOpacity 
              style={styles.viewAllBtn}
              onPress={() => navigation.navigate('DailySales', { date: currentDate.toISOString() })}
            >
              <Text style={styles.viewAllText}>View All {totalItemSales} Items</Text>
              <ChevronRight size={16} color={COLORS.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.actionsScroll}
        >
          {quickActions.map((action, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.actionScrollItem}
              onPress={() => {
                if (action.route === 'ExpenseList') {
                  navigation.navigate('ExpenseList');
                } else {
                  navigation.navigate(action.route);
                }
              }}
            >
              <LinearGradient colors={action.color} style={styles.actionIconBg}>
                <action.icon size={28} color={COLORS.white} strokeWidth={2} />
              </LinearGradient>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  greeting: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  shopName: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
  },
  avatarBtn: {},
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  avatarText: {
    ...TYPOGRAPHY.h4,
    color: COLORS.white,
  },
  sectionTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.text,
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  actionsScroll: {
    paddingRight: SPACING.md,
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  actionScrollItem: {
    width: 100,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.sm,
  },
  actionIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  actionLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.text,
    fontWeight: '500',
  },
  alertsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOW.sm,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  seeAll: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.primary,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  viewAllText: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
    marginRight: SPACING.xs,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  dateBtn: {
    padding: SPACING.xs,
    backgroundColor: COLORS.primaryLight + '20',
    borderRadius: BORDER_RADIUS.sm,
  },
  dateText: {
    ...TYPOGRAPHY.label,
    color: COLORS.text,
    minWidth: 80,
    textAlign: 'center',
  },
  itemSaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  itemSaleLeft: {
    flex: 1,
  },
  itemSaleName: {
    ...TYPOGRAPHY.label,
    color: COLORS.text,
    marginBottom: 4,
  },
  itemSaleQty: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  itemSaleRight: {
    alignItems: 'flex-end',
  },
  itemSaleRevenue: {
    ...TYPOGRAPHY.label,
    color: COLORS.success,
    marginBottom: 4,
  },
  itemSaleProfit: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});

export default DashboardScreen;
