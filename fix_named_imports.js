const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk(path.join(__dirname, 'src'));

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;
  
  // Fix imports from named to default
  content = content.replace(/import\s+\{\s*Input\s*\}\s+from\s+['"]([^'"]+)['"]/g, "import Input from '$1'");
  content = content.replace(/import\s+\{\s*Button\s*\}\s+from\s+['"]([^'"]+)['"]/g, "import Button from '$1'");
  content = content.replace(/import\s+\{\s*CartItem\s*\}\s+from\s+['"]([^'"]+)['"]/g, "import CartItem from '$1'");
  content = content.replace(/import\s+\{\s*BillSummary\s*\}\s+from\s+['"]([^'"]+)['"]/g, "import BillSummary from '$1'");

  if (content !== originalContent) {
    fs.writeFileSync(file, content);
    console.log('Fixed imports in', file);
  }
});
console.log('Done fixing component imports');
