import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { DashboardStackParamList } from './types';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import DailySalesScreen from '../screens/dashboard/DailySalesScreen';
import ExpenseListScreen from '../screens/dashboard/ExpenseListScreen';
import AddExpenseScreen from '../screens/dashboard/AddExpenseScreen';
import { colors } from '../theme/colors';

const Stack = createStackNavigator<DashboardStackParamList>();

const DashboardNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        cardStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen 
        name="DashboardHome" 
        component={DashboardScreen} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="DailySales" 
        component={DailySalesScreen} 
        options={{ title: 'Daily Item Sales' }} 
      />
      <Stack.Screen 
        name="ExpenseList" 
        component={ExpenseListScreen} 
        options={{ title: 'Galla / Expenses' }} 
      />
      <Stack.Screen 
        name="AddExpense" 
        component={AddExpenseScreen} 
        options={{ title: 'Add Expense' }} 
      />
    </Stack.Navigator>
  );
};

export default DashboardNavigator;
