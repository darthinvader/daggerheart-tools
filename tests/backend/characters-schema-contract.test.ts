import { describe, expect, it } from 'vitest';

import {
  CHARACTER_DB_OPTIONAL_COLUMN_MIGRATIONS,
  CHARACTER_DB_OPTIONAL_COLUMNS,
  CHARACTER_DB_SERVER_COLUMNS,
  CHARACTER_DB_WRITE_COLUMNS,
} from '@/lib/api/characters-db-schema';
import {
  getSupabaseMissingColumnError,
  isSupabaseMissingColumnError,
} from '@/lib/connectivity';

import { parseCharactersTableColumns } from './helpers/parse-characters-table-columns';

describe('characters table schema contract', () => {
  const migrationColumns = parseCharactersTableColumns();

  it('includes core character columns from migrations', () => {
    for (const column of [
      'id',
      'user_id',
      'identity',
      'traits',
      'client_revision',
      'sync_metadata',
      'beastform',
      'campaign_notes',
      'table_actions',
    ]) {
      expect(migrationColumns.has(column), `missing ${column}`).toBe(true);
    }
  });

  it('maps every API write column to a migration column', () => {
    const missing = CHARACTER_DB_WRITE_COLUMNS.filter(
      column => !migrationColumns.has(column)
    );
    expect(missing).toEqual([]);
  });

  it('documents optional columns with migration files', () => {
    for (const column of CHARACTER_DB_OPTIONAL_COLUMNS) {
      expect(CHARACTER_DB_OPTIONAL_COLUMN_MIGRATIONS[column]).toMatch(/\.sql$/);
      expect(migrationColumns.has(column)).toBe(true);
    }
  });

  it('keeps server-managed columns out of client write map', () => {
    for (const column of CHARACTER_DB_SERVER_COLUMNS) {
      expect(CHARACTER_DB_WRITE_COLUMNS).not.toContain(column);
    }
    for (const column of CHARACTER_DB_SERVER_COLUMNS) {
      expect(migrationColumns.has(column)).toBe(true);
    }
  });
});

describe('Supabase missing-column errors', () => {
  it('parses PostgREST schema-cache column errors', () => {
    const error = {
      message:
        "Could not find the 'sync_metadata' column of 'characters' in the schema cache",
    };
    expect(getSupabaseMissingColumnError(error)).toEqual({
      column: 'sync_metadata',
      table: 'characters',
    });
    expect(
      isSupabaseMissingColumnError(error, 'sync_metadata', 'characters')
    ).toBe(true);
  });

  it('does not treat missing-column errors as row-not-found', () => {
    const error = {
      message:
        "Could not find the 'sync_metadata' column of 'characters' in the schema cache",
    };
    expect(isSupabaseMissingColumnError(error)).toBe(true);
  });
});
