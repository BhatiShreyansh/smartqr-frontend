import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { analyticsApi } from '../../api/analytics.api';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../theme';
import { formatCurrency } from '../../utils/formatters';
import { useAppTheme } from '../../hooks/useAppTheme';

const ITEMS_PER_PAGE = 20; // Load 20 items at a time for optimal performance
const DailySalesScreen = ({ route }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const { date } = route.params || {};
  
  const [items, setItems] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const fetchItems = async (pageNumber = 1, isRefresh = false) => {
    if (isLoading) return;
    
    try {
      if (isRefresh) setIsRefreshing(true);
      else setIsLoading(true);
      
      const res = await analyticsApi.getDailyItemSales(date, pageNumber, ITEMS_PER_PAGE);
      const newItems = res.data.data.items || [];
      const count = res.data.data.totalCount || 0;
      
      if (isRefresh || pageNumber === 1) {
        setItems(newItems);
      } else {
        setItems(prev => [...prev, ...newItems]);
      }
      
      setTotalCount(count);
      setHasMore(newItems.length === ITEMS_PER_PAGE);
      setPage(pageNumber);
    } catch (error) {
      console.error("Failed to fetch daily sales", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchItems(1, true);
  }, [date]);

  const handleLoadMore = () => {
    if (hasMore && !isLoading && !isRefreshing) {
      fetchItems(page + 1);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.itemRow}>
      <View style={styles.itemLeft}>
        <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.itemQty}>{item.qty} units sold</Text>
      </View>
      <View style={styles.itemRight}>
        <Text style={styles.itemRevenue}>{formatCurrency(item.revenue)}</Text>
        <Text style={styles.itemProfit}>Profit: {formatCurrency(item.profit)}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>Showing {items.length} of {totalCount} items sold</Text>
      </View>
      
      <FlatList
        data={items}
        keyExtractor={(item, index) => item._id || index.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshing={isRefreshing}
        onRefresh={() => fetchItems(1, true)}
        ListFooterComponent={() => (
          <View style={styles.footerLoader}>
            {isLoading && !isRefreshing ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : hasMore ? (
              <TouchableOpacity style={styles.loadMoreBtn} onPress={handleLoadMore}>
                <Text style={styles.loadMoreText}>Load More</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  listContent: {
    padding: SPACING.md,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  itemLeft: {
    flex: 1,
  },
  itemName: {
    ...TYPOGRAPHY.label,
    color: COLORS.text,
    marginBottom: 4,
  },
  itemQty: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  itemRight: {
    alignItems: 'flex-end',
  },
  itemRevenue: {
    ...TYPOGRAPHY.label,
    color: COLORS.success,
    marginBottom: 4,
  },
  itemProfit: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  footerLoader: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  loadMoreBtn: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.primaryLight + '20',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  loadMoreText: {
    ...TYPOGRAPHY.label,
    color: COLORS.primary,
  }
});

export default DailySalesScreen;
