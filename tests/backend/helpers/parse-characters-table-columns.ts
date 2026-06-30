import fs from 'node:fs';
import path from 'node:path';

const MIGRATIONS_DIR = path.join(process.cwd(), 'supabase/migrations');

/** Parse `characters` table columns from SQL migration files. */
export function parseCharactersTableColumns(
  migrationsDir = MIGRATIONS_DIR
): Set<string> {
  const columns = new Set<string>();
  const files = fs
    .readdirSync(migrationsDir)
    .filter(name => name.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    ingestCharactersSql(sql, columns);
  }

  return columns;
}

function ingestCharactersSql(sql: string, columns: Set<string>): void {
  const createMatch =
    /CREATE TABLE IF NOT EXISTS characters\s*\(([\s\S]*?)\);/i.exec(sql);
  if (createMatch) {
    for (const name of parseCreateTableColumns(createMatch[1])) {
      columns.add(name);
    }
  }

  const alterRegex =
    /ALTER TABLE characters[\s\S]*?ADD COLUMN IF NOT EXISTS\s+([a-z_][a-z0-9_]*)/gi;
  for (const match of sql.matchAll(alterRegex)) {
    columns.add(match[1]);
  }

  const alterBlockRegex =
    /ALTER TABLE characters\s+ADD COLUMN IF NOT EXISTS\s+([a-z_][a-z0-9_]*)/gi;
  for (const match of sql.matchAll(alterBlockRegex)) {
    columns.add(match[1]);
  }
}

function parseCreateTableColumns(body: string): string[] {
  const names: string[] = [];
  for (const rawLine of body.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('--') || line.startsWith('CONSTRAINT')) {
      continue;
    }
    const match = /^([a-z_][a-z0-9_]*)\s+/i.exec(line);
    if (match) names.push(match[1]);
  }
  return names;
}
