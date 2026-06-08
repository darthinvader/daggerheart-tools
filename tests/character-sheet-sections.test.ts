import { describe, expect, it } from 'vitest';

import {
  allowsEditModal,
  resolveDisplayMode,
} from '../src/lib/character-sheet/section-mode';
import {
  DEFAULT_DESKTOP_SECTION,
  DEFAULT_MOBILE_SECTION,
  getDefaultSection,
  normalizeCharacterSection,
} from '../src/lib/character-sheet/sections';

describe('normalizeCharacterSection', () => {
  it('returns desktop default when value is missing', () => {
    expect(normalizeCharacterSection(undefined)).toBe(DEFAULT_DESKTOP_SECTION);
  });

  it('passes through canonical section ids', () => {
    expect(normalizeCharacterSection('combat')).toBe('combat');
    expect(normalizeCharacterSection('gear')).toBe('gear');
    expect(normalizeCharacterSection('quick')).toBe('quick');
  });

  it('maps legacy tab aliases to canonical sections', () => {
    expect(normalizeCharacterSection('overview')).toBe('stats');
    expect(normalizeCharacterSection('fight')).toBe('combat');
    expect(normalizeCharacterSection('heritage-class')).toBe('character');
    expect(normalizeCharacterSection('equipment-items')).toBe('gear');
    expect(normalizeCharacterSection('session-log')).toBe('session');
    expect(normalizeCharacterSection('quick-view')).toBe('quick');
    expect(normalizeCharacterSection('downtime')).toBe('stats');
  });

  it('falls back to desktop default for unknown values', () => {
    expect(normalizeCharacterSection('not-a-real-tab')).toBe(
      DEFAULT_DESKTOP_SECTION
    );
  });
});

describe('getDefaultSection', () => {
  it('uses quick on mobile and stats on desktop', () => {
    expect(getDefaultSection(true)).toBe(DEFAULT_MOBILE_SECTION);
    expect(getDefaultSection(false)).toBe(DEFAULT_DESKTOP_SECTION);
  });
});

describe('section-mode helpers', () => {
  describe('resolveDisplayMode', () => {
    it('prefers playMode over buildMode', () => {
      expect(resolveDisplayMode({ playMode: true, buildMode: true })).toBe(
        'play'
      );
    });

    it('returns build when buildMode is set', () => {
      expect(resolveDisplayMode({ buildMode: true })).toBe('build');
    });

    it('uses the provided default when no explicit mode', () => {
      expect(resolveDisplayMode({}, 'play')).toBe('play');
      expect(resolveDisplayMode({})).toBe('build');
    });
  });

  describe('allowsEditModal', () => {
    it('blocks edit modals in play mode or read-only', () => {
      expect(allowsEditModal({ playMode: true })).toBe(false);
      expect(allowsEditModal({ buildMode: true, readOnly: true })).toBe(false);
    });

    it('allows edit modals in build mode when editable', () => {
      expect(allowsEditModal({ buildMode: true })).toBe(true);
    });
  });
});
