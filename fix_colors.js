const fs = require('fs');
const path = require('path');

function replaceColor(filePath, key, newColor) {
  let content = fs.readFileSync(filePath, 'utf8');
  const regex = new RegExp(`(${key}:\\s*\\{[^}]*?color:\\s*)COLORS\\.white(,)`, 'g');
  const newContent = content.replace(regex, `$1${newColor}$2`);
  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent);
    console.log(`Updated ${key} in ${path.basename(filePath)}`);
  }
}

const dir = path.join(__dirname, 'src', 'screens');

// DashboardScreen
replaceColor(path.join(dir, 'dashboard', 'DashboardScreen.tsx'), 'shopName', 'COLORS.text');
replaceColor(path.join(dir, 'dashboard', 'DashboardScreen.tsx'), 'sectionTitle', 'COLORS.text');

// BillingScreen
replaceColor(path.join(dir, 'billing', 'BillingScreen.tsx'), 'emptyTitle', 'COLORS.text');

// PaymentScreen
replaceColor(path.join(dir, 'billing', 'PaymentScreen.tsx'), 'amountValue', 'COLORS.text');
replaceColor(path.join(dir, 'billing', 'PaymentScreen.tsx'), 'qrAmount', 'COLORS.text');

// BillSuccessScreen
replaceColor(path.join(dir, 'billing', 'BillSuccessScreen.tsx'), 'title', 'COLORS.text');
replaceColor(path.join(dir, 'billing', 'BillSuccessScreen.tsx'), 'value', 'COLORS.text');
replaceColor(path.join(dir, 'billing', 'BillSuccessScreen.tsx'), 'actionText', 'COLORS.text');

// CartScreen
replaceColor(path.join(dir, 'billing', 'CartScreen.tsx'), 'customerName', 'COLORS.text');

console.log('Done replacing colors.');
