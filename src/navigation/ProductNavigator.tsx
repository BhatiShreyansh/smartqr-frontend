import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ProductStackParamList } from './types';
import ProductListScreen from '../screens/products/ProductListScreen';
import AddProductScreen from '../screens/products/AddProductScreen';
import ProductDetailScreen from '../screens/products/ProductDetailScreen';
import QRGeneratorScreen from '../screens/products/QRGeneratorScreen';
import { COLORS } from '../theme';

const Stack = createStackNavigator<ProductStackParamList>();

const ProductNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: COLORS.background },
    }}
  >
    <Stack.Screen name="ProductList" component={ProductListScreen} />
    <Stack.Screen name="AddProduct" component={AddProductScreen} />
    <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
    <Stack.Screen name="QRGenerator" component={QRGeneratorScreen} />
  </Stack.Navigator>
);

export default ProductNavigator;
