const fs = require('fs');
const path = require('path');

const walk = function(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = dir + '/' + file;
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.ts') || file.endsWith('.tsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk(path.join(__dirname, 'src'));
files.push(path.join(__dirname, 'App.tsx'));

files.forEach(file => {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/react-native-vector-icons\/MaterialCommunityIcons/g, '@expo/vector-icons/MaterialCommunityIcons');
    content = content.replace(/react-native-linear-gradient/g, 'expo-linear-gradient');
    fs.writeFileSync(file, content);
});

console.log('Fixed Expo imports');
