const fs = require('fs');
const path = require('path');

function processFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  if (content.includes('useAppTheme') && content.includes('createStyles')) {
    return false;
  }

  if (!content.includes('COLORS')) {
    return false;
  }

  // Determine depth based on path
  const parts = filepath.split(path.sep);
  const srcIndex = parts.indexOf('src');
  let depth = parts.length - srcIndex - 2;
  
  let prefix = '../'.repeat(depth);
  if (depth === 0) prefix = './';

  const hookImport = `import { useAppTheme } from '${prefix}hooks/useAppTheme';\n`;

  // Find last import
  const importRegex = /^import .*?;?$/gm;
  let match;
  let lastImportPos = 0;
  while ((match = importRegex.exec(content)) !== null) {
    lastImportPos = match.index + match[0].length;
  }

  if (lastImportPos > 0) {
    content = content.slice(0, lastImportPos) + '\n' + hookImport + content.slice(lastImportPos);
  } else {
    content = hookImport + content;
  }

  // Find component
  const compRegex = /(?:const|function) ([A-Z][a-zA-Z0-9_]*)(?:.*=>\s*{|\s*\(.*?\)\s*{)/;
  const compMatch = compRegex.exec(content);
  
  if (!compMatch) {
    console.log(`Could not find main component in ${filepath}`);
    return false;
  }

  const insertPos = compMatch.index + compMatch[0].length;
  const injection = `\n  const { colors: COLORS } = useAppTheme();\n  const styles = createStyles(COLORS);\n`;
  content = content.slice(0, insertPos) + injection + content.slice(insertPos);

  // Replace StyleSheet.create
  content = content.replace(
    /const styles = StyleSheet\.create\(\{/g,
    'const createStyles = (COLORS: any) => StyleSheet.create({'
  );

  // Remove COLORS from imports
  content = content.replace(/COLORS,\s*/g, '');
  content = content.replace(/,\s*COLORS/g, '');
  content = content.replace(/import\s*\{\s*COLORS\s*\}\s*from\s*['"].*?theme['"];?\n/g, '');
  content = content.replace(/import\s*\{\s*\}\s*from\s*['"].*?theme['"];?\n/g, '');

  fs.writeFileSync(filepath, content, 'utf8');
  console.log(`Refactored: ${filepath}`);
  return true;
}

function walkSync(dir, callback) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    const stat = fs.statSync(filepath);
    if (stat.isDirectory()) {
      walkSync(filepath, callback);
    } else {
      callback(filepath);
    }
  }
}

let count = 0;
const targetDirs = ['src/components', 'src/screens', 'src/navigation'];

targetDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    walkSync(dir, (filepath) => {
      if (filepath.endsWith('.tsx') || filepath.endsWith('.ts')) {
        if (processFile(filepath)) {
          count++;
        }
      }
    });
  }
});

console.log(`Total files refactored: ${count}`);
