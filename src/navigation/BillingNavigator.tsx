import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { BillingStackParamList } from './types';
import BillingScreen from '../screens/billing/BillingScreen';
import CartScreen from '../screens/billing/CartScreen';
import PaymentScreen from '../screens/billing/PaymentScreen';
import BillSuccessScreen from '../screens/billing/BillSuccessScreen';
import InvoicePreviewScreen from '../screens/invoices/InvoicePreviewScreen';

const Stack = createStackNavigator<BillingStackParamList>();

const BillingNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#0F0E17' },
    }}
  >
    <Stack.Screen name="Billing" component={BillingScreen} />
    <Stack.Screen name="Cart" component={CartScreen} />
    <Stack.Screen name="Payment" component={PaymentScreen} />
    <Stack.Screen name="BillSuccess" component={BillSuccessScreen} />
    <Stack.Screen name="InvoicePreview" component={InvoicePreviewScreen} />
  </Stack.Navigator>
);

export default BillingNavigator;
