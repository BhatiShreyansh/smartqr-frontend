const fs = require('fs');
const path = require('path');

const filesToFix = [
  'src/screens/billing/BillingScreen.tsx',
  'src/screens/billing/BillSuccessScreen.tsx',
  'src/screens/billing/CartScreen.tsx',
  'src/screens/billing/PaymentScreen.tsx'
];

filesToFix.forEach(file => {
  const fullPath = path.join(__dirname, file);
  if (!fs.existsSync(fullPath)) return;
  
  let content = fs.readFileSync(fullPath, 'utf8');
  
  // Extract component name from export const Name = ...
  const match = content.match(/^export const ([A-Za-z0-9_]+) =/m);
  if (match) {
    const componentName = match[1];
    
    // Change export const to const
    content = content.replace(/^export const /m, 'const ');
    
    // Add export default at the bottom if not exists
    if (!content.includes(`export default ${componentName};`)) {
      content += `\nexport default ${componentName};\n`;
    }
    
    fs.writeFileSync(fullPath, content);
  }
});

console.log('Fixed exports for all billing screens');
