import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { MainTabParamList } from './types';
import { colors } from '../theme/colors';
import { Home, Receipt, Package, Users, Menu } from 'lucide-react-native';
import DashboardNavigator from './DashboardNavigator';
import BillingNavigator from './BillingNavigator';
import ProductNavigator from './ProductNavigator';
import CustomerNavigator from './CustomerNavigator';
import SettingsNavigator from './SettingsNavigator';

const Tab = createBottomTabNavigator<MainTabParamList>();

interface TabIconProps {
  label: string;
  focused: boolean;
  Icon: React.ElementType;
}

const TabIcon: React.FC<TabIconProps> = ({ label, focused, Icon }) => (
  <View style={[styles.tabItem, focused && styles.tabItemActive]}>
    <Icon size={22} color={focused ? colors.primary : colors.textMuted} strokeWidth={focused ? 2.5 : 2} />
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
      {label}
    </Text>
  </View>
);

const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Home" focused={focused} Icon={Home} />
          ),
        }}
      />
      <Tab.Screen
        name="BillingTab"
        component={BillingNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Billing" focused={focused} Icon={Receipt} />
          ),
        }}
      />
      <Tab.Screen
        name="ProductsTab"
        component={ProductNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Products" focused={focused} Icon={Package} />
          ),
        }}
      />
      <Tab.Screen
        name="CustomersTab"
        component={CustomerNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Customers" focused={focused} Icon={Users} />
          ),
        }}
      />
      <Tab.Screen
        name="More"
        component={SettingsNavigator}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon label="More" focused={focused} Icon={Menu} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 70,
    paddingVertical: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  tabItemActive: {
    backgroundColor: colors.primaryLight + '33',
  },
  tabLabel: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});

export default MainTabNavigator;
