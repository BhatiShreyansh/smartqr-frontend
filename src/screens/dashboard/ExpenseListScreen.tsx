import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, ReceiptText, Trash2 } from 'lucide-react-native';
import { expenseApi, Expense } from '../../api/expense.api';
import { TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOW } from '../../theme';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useAppTheme } from '../../hooks/useAppTheme';


const ExpenseListScreen = ({ navigation }: any) => {
  const { colors: COLORS } = useAppTheme();
  const styles = createStyles(COLORS);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const fetchExpenses = async () => {
    try {
      setIsLoading(true);
      const res = await expenseApi.getExpenses(); // By default fetches today's expenses
      setExpenses(res.data.data.expenses);
      setTotalAmount(res.data.data.summary.totalAmount);
    } catch (error) {
      console.error('Failed to fetch expenses', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchExpenses();
    });
    return unsubscribe;
  }, [navigation]);

  const handleDelete = async (id: string) => {
    try {
      await expenseApi.deleteExpense(id);
      fetchExpenses();
    } catch (error) {
      console.error('Failed to delete expense', error);
    }
  };

  const formatExpenseDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `📅 ${d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}, ${timeStr}`;
    } catch {
      return dateString;
    }
  };

  const renderItem = ({ item }: { item: Expense }) => (
    <View style={styles.expenseCard}>
      <View style={styles.expenseInfo}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
        </View>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={styles.timeText}>📅 {formatExpenseDate(item.date)} • By {item.staffId?.name || 'Owner'}</Text>
      </View>
      <View style={styles.expenseRight}>
        <Text style={styles.amountText}>- {formatCurrency(item.amount)}</Text>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item._id)}>
          <Trash2 size={18} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      {/* Header Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Total Expenses (Today)</Text>
        <Text style={styles.summaryAmount}>{formatCurrency(totalAmount)}</Text>
      </View>

      {/* List */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : expenses.length === 0 ? (
        <View style={styles.emptyState}>
          <ReceiptText size={48} color={COLORS.borderLight} />
          <Text style={styles.emptyText}>No expenses recorded today</Text>
        </View>
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
        />
      )}

      {/* FAB */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('AddExpense')}
      >
        <Plus color={COLORS.white} size={24} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const createStyles = (COLORS: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  summaryCard: {
    backgroundColor: COLORS.primaryDark,
    margin: SPACING.md,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    ...SHADOW.md,
  },
  summaryLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.white,
    opacity: 0.8,
    marginBottom: SPACING.xs,
  },
  summaryAmount: {
    ...TYPOGRAPHY.h2,
    color: COLORS.white,
  },
  listContainer: {
    padding: SPACING.md,
    paddingBottom: 80,
  },
  expenseCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expenseInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight + '20',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    marginBottom: 4,
  },
  timeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
  },
  expenseRight: {
    alignItems: 'flex-end',
    gap: SPACING.sm,
  },
  amountText: {
    ...TYPOGRAPHY.h4,
    color: COLORS.error,
  },
  deleteBtn: {
    padding: 4,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textMuted,
    marginTop: SPACING.md,
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW.lg,
    elevation: 5,
  },
});

export default ExpenseListScreen;
