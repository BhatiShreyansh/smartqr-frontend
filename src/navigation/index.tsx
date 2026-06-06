import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from './types';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { hydrateAuthThunk } from '../store/slices/authSlice';
import { useAppTheme } from '../hooks/useAppTheme';
import { DefaultTheme, DarkTheme } from '@react-navigation/native';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import socketService from '../services/socketService';

const Stack = createStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const shop = useAppSelector(state => state.auth.shop);
  const { colors, isDark } = useAppTheme();

  React.useEffect(() => {
    dispatch(hydrateAuthThunk());
  }, [dispatch]);

  // Manage Socket Lifecycle
  React.useEffect(() => {
    if (isAuthenticated && shop?._id) {
      socketService.connect().then(() => {
        socketService.joinShop(shop._id);
      });
    } else if (!isAuthenticated) {
      socketService.disconnect();
    }

    return () => {
      // Optional: cleanup if component unmounts, but RootNavigator rarely unmounts
    };
  }, [isAuthenticated, shop?._id]);

  const navigationTheme = isDark ? {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.borderLight,
    }
  } : {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.borderLight,
    }
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="Main" component={MainTabNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
