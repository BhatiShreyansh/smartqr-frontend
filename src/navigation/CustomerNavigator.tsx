import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { CustomerStackParamList } from './types';
import CustomerListScreen from '../screens/customers/CustomerListScreen';
import AddCustomerScreen from '../screens/customers/AddCustomerScreen';
import CustomerDetailScreen from '../screens/customers/CustomerDetailScreen';
import KhataScreen from '../screens/customers/KhataScreen';
import { COLORS } from '../theme';

const Stack = createStackNavigator<CustomerStackParamList>();

const CustomerNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: COLORS.background },
    }}
  >
    <Stack.Screen name="CustomerList" component={CustomerListScreen} />
    <Stack.Screen name="AddCustomer" component={AddCustomerScreen} />
    <Stack.Screen name="CustomerDetail" component={CustomerDetailScreen} />
    <Stack.Screen name="Khata" component={KhataScreen} />
  </Stack.Navigator>
);

export default CustomerNavigator;
