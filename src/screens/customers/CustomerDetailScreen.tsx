import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CustomerDetailScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>CustomerDetailScreen (Coming Soon)</Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F0E17',
  },
  text: {
    color: '#fff',
    fontSize: 20,
  },
});

export default CustomerDetailScreen;
