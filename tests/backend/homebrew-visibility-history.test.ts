import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Contract test for the consolidated migrations — homebrew draft visibility
 * + linear revision history. Guards the pieces the frontend relies on: the
 * ('private','draft','public') visibility CHECK, GM/collaborator read paths,
 * forks landing as drafts, and the revision table/RLS/trigger. Reads all
 * migration files concatenated so it survives statements moving between the
 * consolidated files (001_schema / 002_functions / 003_policies).
 */
const migrationsDir = join(__dirname, '../../supabase/migrations');
const sql = readdirSync(migrationsDir)
  .filter(name => name.endsWith('.sql'))
  .sort()
  .map(name => readFileSync(join(migrationsDir, name), 'utf8'))
  .join('\n');

describe('homebrew visibility: enum', () => {
  it('constrains visibility to private/draft/public', () => {
    expect(sql).toMatch(
      /CHECK \(visibility IN \('private', 'draft', 'public'\)\)/
    );
  });
});

describe('homebrew visibility: read access', () => {
  it('lets collaborators view shared private/draft content', () => {
    expect(sql).toMatch(
      /CREATE OR REPLACE FUNCTION can_view_homebrew_content[\s\S]*homebrew_collaborators/
    );
  });

  it('lets campaign GMs view linked private/draft content', () => {
    expect(sql).toContain(
      'Homebrew: campaign GMs can view linked private/draft content'
    );
    expect(sql).toMatch(/campaigns\.gm_id = auth\.uid\(\)/);
  });

  it('scopes campaign homebrew to what each member may see', () => {
    expect(sql).toMatch(
      /CREATE OR REPLACE FUNCTION get_campaign_homebrew[\s\S]*visibility = 'public'[\s\S]*owner_id = auth\.uid\(\)/
    );
  });
});

describe('homebrew visibility: forking', () => {
  it('creates forks as drafts', () => {
    expect(sql).toMatch(
      /CREATE OR REPLACE FUNCTION fork_homebrew_content[\s\S]*'draft',/
    );
  });
});

describe('homebrew visibility: revision history', () => {
  it('creates the homebrew_revisions table with RLS enabled', () => {
    expect(sql).toMatch(/CREATE TABLE IF NOT EXISTS homebrew_revisions/);
    expect(sql).toMatch(
      /ALTER TABLE homebrew_revisions ENABLE ROW LEVEL SECURITY/
    );
  });

  it('lets owners and collaborators read revisions', () => {
    expect(sql).toContain('Homebrew revisions: owner can select');
    expect(sql).toContain('Homebrew revisions: collaborators can select');
  });

  it('makes released content history world-readable', () => {
    expect(sql).toContain(
      'Homebrew revisions: public content history is readable'
    );
    expect(sql).toMatch(/hc\.visibility = 'public'/);
  });

  it('records revisions via an AFTER UPDATE trigger', () => {
    expect(sql).toMatch(
      /CREATE TRIGGER homebrew_record_revision[\s\S]*AFTER UPDATE ON homebrew_content/
    );
  });

  it('only records when user-facing fields change (no counter noise)', () => {
    for (const field of [
      'name',
      'description',
      'content',
      'tags',
      'visibility',
    ]) {
      expect(sql).toContain(`OLD.${field} IS DISTINCT FROM NEW.${field}`);
    }
  });

  it('skips soft-deleted rows', () => {
    expect(sql).toMatch(/OLD\.deleted_at IS NULL AND NEW\.deleted_at IS NULL/);
  });
});
