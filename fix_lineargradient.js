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
      if (file.endsWith('.tsx')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk(path.join(__dirname, 'src'));

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes("import LinearGradient from 'expo-linear-gradient'")) {
    content = content.replace("import LinearGradient from 'expo-linear-gradient'", "import { LinearGradient } from 'expo-linear-gradient'");
    fs.writeFileSync(file, content);
  }
});
console.log('Fixed LinearGradient imports');
