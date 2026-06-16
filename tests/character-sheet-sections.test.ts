import { describe, expect, it } from 'vitest';

import {
  allowsDirectCounter,
  allowsEditModal,
  allowsEditModalForSurface,
  allowsToggleOnly,
  allowsTraitMarks,
  allowsTraitScoreEdit,
  resolveDisplayMode,
  resolveEditSurface,
  showsInlineEditButton,
  showsSectionEditLink,
} from '../src/lib/character-sheet/section-mode';
import {
  DEFAULT_DESKTOP_SECTION,
  DEFAULT_MOBILE_SECTION,
  getDefaultSection,
  getDesktopSections,
  normalizeCharacterSection,
} from '../src/lib/character-sheet/sections';

describe('normalizeCharacterSection', () => {
  it('returns desktop default when value is missing', () => {
    expect(normalizeCharacterSection(undefined)).toBe(DEFAULT_DESKTOP_SECTION);
  });

  it('passes through canonical section ids', () => {
    expect(normalizeCharacterSection('combat')).toBe('combat');
    expect(normalizeCharacterSection('equipment')).toBe('equipment');
    expect(normalizeCharacterSection('build-stats')).toBe('build-stats');
    expect(normalizeCharacterSection('identity')).toBe('identity');
    expect(normalizeCharacterSection('quick')).toBe('quick');
    expect(normalizeCharacterSection('rest')).toBe('rest');
  });

  it('maps legacy tab aliases to canonical sections', () => {
    expect(normalizeCharacterSection('overview')).toBe('build-stats');
    expect(normalizeCharacterSection('stats')).toBe('combat');
    expect(normalizeCharacterSection('fight')).toBe('combat');
    expect(normalizeCharacterSection('heritage-class')).toBe('build-stats');
    expect(normalizeCharacterSection('identity-story')).toBe('identity');
    expect(normalizeCharacterSection('equipment-items')).toBe('equipment');
    expect(normalizeCharacterSection('session-log')).toBe('notes');
    expect(normalizeCharacterSection('quick-view')).toBe('quick');
    expect(normalizeCharacterSection('downtime')).toBe('rest');
    expect(normalizeCharacterSection('gear')).toBe('equipment');
    expect(normalizeCharacterSection('character')).toBe('build-stats');
    expect(normalizeCharacterSection('session')).toBe('notes');
    expect(normalizeCharacterSection('loadout')).toBe('domain');
    expect(normalizeCharacterSection('countdowns')).toBe('rest');
  });

  it('falls back to desktop default for unknown values', () => {
    expect(normalizeCharacterSection('not-a-real-tab')).toBe(
      DEFAULT_DESKTOP_SECTION
    );
  });
});

describe('getDefaultSection', () => {
  it('uses quick on mobile and combat on desktop', () => {
    expect(getDefaultSection(true)).toBe(DEFAULT_MOBILE_SECTION);
    expect(getDefaultSection(false)).toBe(DEFAULT_DESKTOP_SECTION);
  });
});

describe('getDesktopSections', () => {
  it('hides companion and beastform when disabled', () => {
    const all = getDesktopSections({
      companionEnabled: true,
      beastformEnabled: true,
    });
    expect(all.some(s => s.id === 'companion')).toBe(true);
    expect(all.some(s => s.id === 'beastform')).toBe(true);

    const none = getDesktopSections({
      companionEnabled: false,
      beastformEnabled: false,
    });
    expect(none.some(s => s.id === 'companion')).toBe(false);
    expect(none.some(s => s.id === 'beastform')).toBe(false);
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

  describe('resolveEditSurface', () => {
    it('maps play and combat sections to combat surface', () => {
      expect(resolveEditSurface({ playMode: true })).toBe('combat');
      expect(resolveEditSurface({ sectionId: 'combat' })).toBe('combat');
      expect(resolveEditSurface({ sectionId: 'quick' })).toBe('combat');
    });

    it('maps rest section to rest surface', () => {
      expect(resolveEditSurface({ sectionId: 'rest' })).toBe('rest');
    });

    it('maps build sections to build-inline', () => {
      expect(resolveEditSurface({ buildMode: true })).toBe('build-inline');
      expect(resolveEditSurface({ sectionId: 'equipment' })).toBe(
        'build-inline'
      );
    });

    it('returns readonly when readOnly is set', () => {
      expect(resolveEditSurface({ readOnly: true, playMode: true })).toBe(
        'readonly'
      );
    });
  });

  describe('edit surface policies', () => {
    it('allows current vitals in combat but not max', () => {
      expect(allowsDirectCounter('combat', 'current')).toBe(true);
      expect(allowsDirectCounter('combat', 'max')).toBe(false);
      expect(allowsDirectCounter('build-inline', 'max')).toBe(true);
    });

    it('allows toggles and trait marks only in combat', () => {
      expect(allowsToggleOnly('combat')).toBe(true);
      expect(allowsToggleOnly('build-inline')).toBe(false);
      expect(allowsTraitMarks('combat')).toBe(true);
      expect(allowsTraitMarks('build-inline')).toBe(false);
    });

    it('allows trait score edit only in build surfaces', () => {
      expect(allowsTraitScoreEdit('combat')).toBe(false);
      expect(allowsTraitScoreEdit('rest')).toBe(false);
      expect(allowsTraitScoreEdit('build-inline')).toBe(true);
      expect(allowsTraitScoreEdit('build-modal')).toBe(true);
    });

    it('never shows section edit links', () => {
      expect(showsSectionEditLink('combat')).toBe(false);
      expect(showsSectionEditLink('build-inline')).toBe(false);
    });

    it('blocks edit modals in combat and rest', () => {
      expect(allowsEditModalForSurface('combat')).toBe(false);
      expect(allowsEditModalForSurface('rest')).toBe(false);
      expect(allowsEditModalForSurface('build-inline')).toBe(true);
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

  describe('showsInlineEditButton', () => {
    it('never shows inline edit in play/combat surfaces', () => {
      expect(
        showsInlineEditButton({
          playMode: true,
          canChange: true,
        })
      ).toBe(false);
      expect(
        showsInlineEditButton({
          sectionId: 'combat',
          canChange: true,
        })
      ).toBe(false);
    });

    it('shows inline edit for embedded studio panels with hidden headers', () => {
      expect(
        showsInlineEditButton({
          buildMode: true,
          hideHeader: true,
          canChange: true,
        })
      ).toBe(true);
    });
  });
});
