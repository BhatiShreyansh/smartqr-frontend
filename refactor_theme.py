import os
import re

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Skip if already refactored
    if 'useAppTheme' in content and 'createStyles' in content:
        return False

    # Check if file uses COLORS
    if 'COLORS' not in content:
        return False

    # 1. Update imports
    # Find: import { ..., COLORS, ... } from '../../theme';
    # Need to handle different relative paths: '../theme', '../../theme', '../../../theme'
    
    # We will just add the useAppTheme import at the top of the file
    # Determine depth based on filepath
    depth = filepath.count(os.sep) - 2 # src/components/common/Button.tsx -> 2 -> '../../'
    if 'screens' in filepath:
        depth = filepath.count(os.sep) - 2
    
    prefix = '../' * depth
    if depth == 0:
        prefix = './'
        
    hook_import = f"import {{ useAppTheme }} from '{prefix}hooks/useAppTheme';\n"
    
    # Find the last import statement to insert after it
    imports_end = [m.end() for m in re.finditer(r"^import .*?;?$", content, re.MULTILINE)]
    if imports_end:
        last_import_pos = imports_end[-1]
        content = content[:last_import_pos] + "\n" + hook_import + content[last_import_pos:]
    else:
        content = hook_import + content

    # 2. Find the main React component declaration
    # e.g., const Button = ({ ... }) => {
    # or const Button: React.FC<Props> = ({ ... }) => {
    
    # We look for: const Name = ... => {
    comp_match = re.search(r"const ([A-Z][a-zA-Z0-9_]*) = .*?=>\s*{", content)
    if not comp_match:
        # try function Name() {
        comp_match = re.search(r"function ([A-Z][a-zA-Z0-9_]*)\s*\(.*?\)\s*{", content)
        if not comp_match:
            print(f"Could not find main component in {filepath}")
            return False

    insert_pos = comp_match.end()
    
    injection = "\n  const { colors: COLORS } = useAppTheme();\n  const styles = createStyles(COLORS);\n"
    content = content[:insert_pos] + injection + content[insert_pos:]

    # 3. Replace StyleSheet.create
    # const styles = StyleSheet.create({ -> const createStyles = (COLORS: any) => StyleSheet.create({
    content = re.sub(
        r"const styles = StyleSheet\.create\(\{",
        r"const createStyles = (COLORS: any) => StyleSheet.create({",
        content
    )

    # Note: If the file imports COLORS directly, we should probably remove it from the import list to avoid conflicts,
    # but since we redefine it as a const inside the function, the inner block scope shadows the outer import.
    # To be safe and clean, let's remove COLORS from the import { ... } from '.../theme'
    content = re.sub(r"COLORS,\s*", "", content)
    content = re.sub(r",\s*COLORS", "", content)
    content = re.sub(r"import\s*{\s*COLORS\s*}\s*from\s*['\"].*?theme['\"];?\n", "", content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
        
    print(f"Refactored: {filepath}")
    return True

def main():
    target_dirs = ['src/components', 'src/screens', 'src/navigation']
    count = 0
    for d in target_dirs:
        for root, _, files in os.walk(d):
            for file in files:
                if file.endswith('.tsx') or file.endswith('.ts'):
                    filepath = os.path.join(root, file)
                    if process_file(filepath):
                        count += 1
                        
    print(f"Total files refactored: {count}")

if __name__ == '__main__':
    main()
