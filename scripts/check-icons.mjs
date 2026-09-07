import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const homeJsPath = path.join(process.cwd(), 'src/pages/Home.js');
const content = fs.readFileSync(homeJsPath, 'utf8');

// --- Extract named imports from @ant-design/icons ---
const importBlock = content.match(/import\s*\{([^}]+)\}\s*from\s*'@ant-design\/icons'/s);
if (!importBlock) {
  console.error('Cannot find @ant-design/icons named import in Home.js');
  process.exit(1);
}
const imports = importBlock[1]
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);
const importSet = new Set(imports);

// --- Extract iconMap values ---
const iconMapStart = content.indexOf('const iconMap = {');
const iconMapEnd = content.indexOf('};', iconMapStart) + 2;
if (iconMapStart === -1 || iconMapEnd === -1) {
  console.error('Cannot find iconMap in Home.js');
  process.exit(1);
}
const iconMapBody = content.slice(iconMapStart, iconMapEnd);
const iconNames = [...iconMapBody.matchAll(/:\s*([A-Z][A-Za-z0-9]*)\b/g)]
  .map(m => m[1])
  .filter(name => name !== 'default');

if (iconNames.length === 0) {
  console.error('No iconMap values found in Home.js');
  process.exit(1);
}

// --- Resolve actual exports from @ant-design/icons ---
function resolveIconsPkg() {
  const base = path.join(process.cwd(), 'node_modules', '@ant-design', 'icons');
  const esIndex = path.join(base, 'es', 'index.js');
  if (fs.existsSync(esIndex)) {
    const c = fs.readFileSync(esIndex, 'utf8');
    if (c.includes('export * from "./icons"') || c.includes("export * from './icons'")) {
      return path.join(base, 'es', 'icons', 'index.js');
    }
    return esIndex;
  }
  const pnpmPattern = path.join(process.cwd(), 'node_modules', '.pnpm', '@ant-design+icons@*', 'node_modules', '@ant-design', 'icons');
  const dir = path.dirname(pnpmPattern);
  const matches = fs.readdirSync(dir).filter(f => f.startsWith('@ant-design+icons@'));
  if (matches.length > 0) {
    return path.join(dir, matches[0], 'node_modules', '@ant-design', 'icons', 'es', 'icons', 'index.js');
  }
  throw new Error('Cannot resolve @ant-design/icons package');
}

const iconsFilePath = resolveIconsPkg();
const iconsModuleContent = fs.readFileSync(iconsFilePath, 'utf8');
const exportMatches = [...iconsModuleContent.matchAll(/export\s+\{[^}]*default\s+as\s+([A-Z][A-Za-z0-9]*)/g)].map(m => m[1]);
const exportSet = new Set(exportMatches);

// --- Validate imports ---
const badImports = imports.filter(name => !exportSet.has(name));
if (badImports.length > 0) {
  console.error('');
  console.error('=== Home.js import audit FAILED ===');
  console.error('The following names imported from @ant-design/icons do NOT exist in the package:');
  badImports.forEach(name => console.error('  - ' + name));
  console.error('');
  process.exit(1);
}

// --- Validate iconMap values ---
const missing = iconNames.filter(name => !exportSet.has(name));
if (missing.length > 0) {
  console.error('');
  console.error('=== Home.js iconMap audit FAILED ===');
  console.error('The following iconMap values are NOT exported by @ant-design/icons:');
  missing.forEach(name => console.error('  - ' + name));
  console.error('');
  process.exit(1);
}

console.log('Home.js icon audit PASSED: ' + imports.length + ' imports, ' + iconNames.length + ' iconMap entries all valid.');
