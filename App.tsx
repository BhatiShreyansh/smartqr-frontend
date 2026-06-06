import React from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { store } from './src/store';
import AppNavigator from './src/navigation';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, StatusBar, LogBox } from 'react-native';
import { useAppTheme } from './src/hooks/useAppTheme';

import { Platform } from 'react-native';

LogBox.ignoreAllLogs(true); // Ignore all log warnings

if (Platform.OS === 'web') {
  const style = document.createElement('style');
  style.textContent = `
    html, body, #root {
      position: fixed;
      top: 0;
      bottom: 0;
      left: 0;
      right: 0;
      width: 100%;
      overflow: hidden;
      overscroll-behavior: none;
    }
  `;
  document.head.appendChild(style);
}

const AppContent = () => {
  const { colors, isDark } = useAppTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar 
        barStyle={isDark ? "light-content" : "dark-content"} 
        backgroundColor={colors.background} 
        translucent={false}
      />
      <AppNavigator />
    </GestureHandlerRootView>
  );
};

const App = () => {
  return (
    <Provider store={store}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;
