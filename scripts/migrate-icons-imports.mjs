#!/usr/bin/env node
/**
 * Split @/lib/icons imports: curated maps stay; lucide icons → lucide-react.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src');

const CURATED = new Set([
  'DomainIcons',
  'ClassIcons',
  'EquipmentSlotIcons',
  'FeatureTypeIcons',
  'CardTypeIcons',
  'DynamicIcon',
  'ICON_SIZE_SM',
  'ICON_SIZE_MD',
  'ICON_SIZE_LG',
  'ICON_SIZE_XL',
  'Wheelchair',
  'LucideIcon',
  'LucideProps',
]);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(tsx?)$/.test(entry.name)) out.push(full);
  }
  return out;
}

function parseSpecifiers(specBlock) {
  const specs = [];
  const parts = specBlock.split(',');
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const typeMatch = trimmed.match(/^type\s+(\w+)$/);
    if (typeMatch) {
      specs.push({ name: typeMatch[1], isType: true, raw: trimmed });
      continue;
    }
    const aliasMatch = trimmed.match(/^(\w+)\s+as\s+(\w+)$/);
    if (aliasMatch) {
      specs.push({
        name: aliasMatch[1],
        alias: aliasMatch[2],
        isType: false,
        raw: trimmed,
      });
      continue;
    }
    specs.push({ name: trimmed, isType: false, raw: trimmed });
  }
  return specs;
}

function formatImport(from, specs) {
  if (!specs.length) return '';
  const typeSpecs = specs.filter(s => s.isType);
  const valueSpecs = specs.filter(s => !s.isType);
  const lines = [];
  if (valueSpecs.length) {
    lines.push(
      `import { ${valueSpecs.map(s => s.raw).join(', ')} } from '${from}';`
    );
  }
  if (typeSpecs.length) {
    lines.push(
      `import type { ${typeSpecs.map(s => s.raw.replace(/^type\s+/, '')).join(', ')} } from '${from}';`
    );
  }
  return lines.join('\n');
}

function migrateFile(filePath) {
  let source = fs.readFileSync(filePath, 'utf8');
  const importRe =
    /import\s+(type\s+\{[^}]+\}|\{[^}]+\})\s+from\s+['"]@\/lib\/icons['"];?/g;
  let changed = false;

  source = source.replace(importRe, match => {
    const isTypeOnly = match.startsWith('import type');
    const block = match.match(/\{([^}]+)\}/)?.[1] ?? '';
    const specs = parseSpecifiers(block).map(s => ({
      ...s,
      isType: s.isType || isTypeOnly,
    }));

    const curated = [];
    const lucide = [];
    for (const spec of specs) {
      const key = spec.alias ?? spec.name;
      if (CURATED.has(key)) curated.push(spec);
      else if (key === 'Wheelchair') {
        lucide.push({
          ...spec,
          name: 'Accessibility',
          alias: 'Wheelchair',
          raw: 'Accessibility as Wheelchair',
        });
      } else lucide.push(spec);
    }

    changed = true;
    return [
      formatImport('@/lib/icons', curated),
      formatImport('lucide-react', lucide),
    ]
      .filter(Boolean)
      .join('\n');
  });

  if (changed) {
    fs.writeFileSync(filePath, source);
    return true;
  }
  return false;
}

let count = 0;
for (const file of walk(SRC)) {
  if (file.endsWith('lib/icons.tsx')) continue;
  if (migrateFile(file)) {
    count++;
    console.log(path.relative(ROOT, file));
  }
}
console.log(`Updated ${count} files`);
