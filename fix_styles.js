const fs = require('fs');
const path = require('path');

function processFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // If it uses createStyles(COLORS) but doesn't define createStyles
  if (content.includes('const styles = createStyles(COLORS);') && !content.includes('const createStyles =')) {
    content = content.replace(/[ \t]*const styles = createStyles\(COLORS\);\n/g, '');
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Fixed missing createStyles in: ${filepath}`);
  }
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

const targetDirs = ['src/components', 'src/screens', 'src/navigation'];

targetDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    walkSync(dir, (filepath) => {
      if (filepath.endsWith('.tsx') || filepath.endsWith('.ts')) {
        processFile(filepath);
      }
    });
  }
});
