import type { CharacterRecord } from '@/lib/api/characters';

import type { HybridLogicalClock } from './hlc';

export type LocalSyncStatus = 'synced' | 'pending' | 'conflict';

export interface CharacterSyncMetadata {
  hlc?: HybridLogicalClock;
  deviceLabel?: string;
  editedAt?: string;
}

export interface LocalCharacterEntry {
  record: CharacterRecord;
  /** Server revision this copy branched from (0 for created offline). */
  baseRevision: number;
  status: LocalSyncStatus;
  lastEditedAt: string;
  lastEditedHlc?: HybridLogicalClock;
  deviceLabel?: string;
}

export interface CharacterSyncSummary {
  pending: number;
  conflicts: number;
  total: number;
}

export class CharacterSyncConflictError extends Error {
  readonly characterId: string;
  readonly serverRevision: number;
  readonly baseRevision: number;

  constructor(
    characterId: string,
    serverRevision: number,
    baseRevision: number
  ) {
    super(
      `Sync conflict for character ${characterId}: server revision ${serverRevision}, expected ${baseRevision}`
    );
    this.name = 'CharacterSyncConflictError';
    this.characterId = characterId;
    this.serverRevision = serverRevision;
    this.baseRevision = baseRevision;
  }
}
