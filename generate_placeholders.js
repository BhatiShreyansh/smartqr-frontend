const fs = require('fs');
const path = require('path');

const screens = [
  'settings/SettingsScreen.tsx',
  'products/ProductListScreen.tsx',
  'products/AddProductScreen.tsx',
  'products/ProductDetailScreen.tsx',
  'products/QRGeneratorScreen.tsx',
  'customers/CustomerListScreen.tsx',
  'customers/AddCustomerScreen.tsx',
  'customers/CustomerDetailScreen.tsx',
  'customers/KhataScreen.tsx'
];

screens.forEach(file => {
  const fullPath = path.join(__dirname, 'src', 'screens', file);
  const dir = path.dirname(fullPath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const componentName = path.basename(file, '.tsx');
  
  const content = `import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ${componentName} = () => {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>${componentName} (Coming Soon)</Text>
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

export default ${componentName};
`;

  fs.writeFileSync(fullPath, content);
});

console.log('Placeholders generated successfully');
