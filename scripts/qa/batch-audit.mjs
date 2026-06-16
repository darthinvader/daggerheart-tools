#!/usr/bin/env node
/**
 * Batch DOM audit — one page.evaluate(), many checks, no per-check round trips.
 */

/**
 * @param {import('playwright').Page} page
 * @param {() => { checks: { id: string, ok: boolean, detail?: string }[], meta?: Record<string, unknown> }} auditFn
 */
export async function runBatchAudit(page, auditFn) {
  return page.evaluate(auditFn);
}

/**
 * @param {{ id: string, ok: boolean, detail?: string }[]} checks
 * @param {(name: string) => void} pass
 * @param {(name: string, detail: string) => void} fail
 * @param {string} [prefix]
 */
export function reportChecks(checks, pass, fail, prefix = '') {
  for (const { id, ok, detail } of checks) {
    const name = prefix ? `${prefix} · ${id}` : id;
    if (ok) pass(name);
    else fail(name, detail || 'check failed');
  }
}

/** In-browser audit for Build Stats section — keep self-contained for evaluate(). */
export function statsSectionAuditSource() {
  const EXPECTED_PANELS = [
    'ancestry',
    'community',
    'class',
    'subclass',
    'vitals',
    'traits',
    'thresholds',
    'core',
    'experiences',
  ];

  const FLOW_ZONE_IDS = {
    ancestry: 'build-ancestry',
    community: 'build-community',
    class: 'build-class',
    subclass: 'build-subclass',
    vitals: 'build-vitals',
    traits: 'build-traits',
    thresholds: 'build-thresholds',
    core: 'build-core',
    experiences: 'build-experiences',
  };

  const checks = [];
  const add = (id, ok, detail = '') => {
    checks.push({ id, ok, detail });
  };

  const overlapArea = (a, b) => {
    const w = Math.max(
      0,
      Math.min(a.right, b.right) - Math.max(a.left, b.left)
    );
    const h = Math.max(
      0,
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
    );
    return w * h;
  };

  const visibleRect = el => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return (
      r.width > 6 &&
      r.height > 6 &&
      style.visibility !== 'hidden' &&
      style.display !== 'none' &&
      style.opacity !== '0'
    );
  };

  const findOverlapsIn = (root, selector, minArea, label) => {
    if (!root) return [];
    const els = [...root.querySelectorAll(selector)].filter(visibleRect);
    const issues = [];
    for (let i = 0; i < els.length; i++) {
      for (let j = i + 1; j < els.length; j++) {
        const area = overlapArea(
          els[i].getBoundingClientRect(),
          els[j].getBoundingClientRect()
        );
        if (area >= minArea) {
          issues.push(
            `${label} #${i + 1} ∩ #${j + 1} (${Math.round(area)}px²)`
          );
        }
      }
    }
    return issues;
  };

  const getPanelRoot = id => {
    const grid = document.querySelector(`[data-panel-id="${id}"]`);
    if (grid && visibleRect(grid)) return grid;
    const zone = document.getElementById(FLOW_ZONE_IDS[id]);
    if (zone) return zone;
    return document.querySelector(`.stats-studio-${id}`);
  };

  const gridHost = document.querySelector('.combat-grid-host');
  const flowSurface = document.querySelector('.sheet-flow-surface-build');
  const isGrid = Boolean(gridHost && visibleRect(gridHost));
  const isFlow = Boolean(!isGrid && flowSurface && visibleRect(flowSurface));
  const layoutMode = isGrid ? 'grid' : isFlow ? 'flow' : 'unknown';

  add('layout.mode', layoutMode !== 'unknown', layoutMode);
  add(
    'layout.host',
    isGrid || isFlow,
    isGrid ? 'grid' : isFlow ? 'flow' : 'none'
  );

  if (isGrid) {
    const panelEls = [...document.querySelectorAll('.combat-grid-panel')];
    add(
      'layout.panel-count',
      panelEls.length >= EXPECTED_PANELS.length,
      `${panelEls.length} grid panels`
    );
  } else if (isFlow) {
    const zones = EXPECTED_PANELS.filter(id =>
      Boolean(document.getElementById(FLOW_ZONE_IDS[id]))
    );
    add(
      'layout.panel-count',
      zones.length >= EXPECTED_PANELS.length,
      `${zones.length} flow zones`
    );
  } else {
    add('layout.panel-count', false, '0 panels');
  }

  let emptyPanels = 0;
  for (const id of EXPECTED_PANELS) {
    const panel = getPanelRoot(id);
    if (!panel) {
      add(`panel.${id}`, false, 'missing from DOM');
      emptyPanels += 1;
      continue;
    }
    const rect = panel.getBoundingClientRect();
    add(
      `panel.${id}.visible`,
      visibleRect(panel),
      `${Math.round(rect.width)}×${Math.round(rect.height)}`
    );

    const title = panel.querySelector(
      '.stats-studio-header-title, .sheet-flow-zone-title'
    );
    add(
      `panel.${id}.title`,
      Boolean(title?.textContent?.trim()),
      title?.textContent?.trim() || 'empty title'
    );

    const body = panel.querySelector(
      '.stats-studio-content, .sheet-flow-zone-body, .combat-grid-panel-body'
    );
    const bodyLen = body?.textContent?.trim().length ?? 0;
    add(`panel.${id}.body`, bodyLen > 8, `${bodyLen} chars`);
    if (bodyLen < 4) emptyPanels += 1;
  }

  add('layout.empty-panels', emptyPanels === 0, `${emptyPanels} empty`);

  const vitals = getPanelRoot('vitals');
  if (vitals) {
    const cards = [...vitals.querySelectorAll('.build-vital-card')];
    add('vitals.card-count', cards.length === 4, `found ${cards.length}`);

    const cardOverlaps = findOverlapsIn(
      vitals,
      '.build-vital-card',
      24,
      'vital-card'
    );
    add(
      'vitals.no-card-overlap',
      cardOverlaps.length === 0,
      cardOverlaps.join('; ')
    );

    const labels = ['HP', 'Armor', 'Stress', 'Hope'];
    for (const label of labels) {
      add(
        `vitals.label.${label.toLowerCase()}`,
        Boolean(
          [...vitals.querySelectorAll('.build-vital-card-label')].some(
            el => el.textContent?.trim().toLowerCase() === label.toLowerCase()
          )
        )
      );
    }

    const steppers = vitals.querySelectorAll('.combat-inline-stepper');
    add('vitals.steppers', steppers.length >= 4, `${steppers.length} steppers`);

    const autoChips = vitals.querySelectorAll('.stats-auto-chip');
    add(
      'vitals.auto-chips',
      autoChips.length >= 4,
      `${autoChips.length} chips`
    );

    const grid = vitals.querySelector('.build-vitals-grid');
    const scars = vitals.querySelector('.build-vital-scars');
    if (grid && scars && visibleRect(grid) && visibleRect(scars)) {
      const g = grid.getBoundingClientRect();
      const s = scars.getBoundingClientRect();
      const gap = s.top - g.bottom;
      add(
        'vitals.scars-below-grid',
        gap >= -2,
        gap < -2
          ? `scars overlaps grid by ${Math.round(-gap)}px`
          : `${Math.round(gap)}px gap`
      );
    } else {
      add('vitals.scars-section', !!scars && visibleRect(scars));
    }

    add(
      'vitals.scratch-art',
      Boolean(
        vitals.querySelector(
          '.build-vital-scar-mark, .build-vitals-scratch-art'
        )
      )
    );
  } else {
    add('vitals.root', false, 'vitals panel not found');
  }

  const traits = getPanelRoot('traits');
  if (traits) {
    const traitRows =
      traits.querySelectorAll('.build-trait-row, .build-traits-grid > *')
        .length || traits.querySelectorAll('[class*="trait"]').length;
    add('traits.rows', traitRows >= 6, `${traitRows} trait nodes`);
  }

  const thresholds = getPanelRoot('thresholds');
  if (thresholds) {
    const toggles = thresholds.querySelectorAll(
      '.stats-studio-header-trailing [role="button"], .stats-studio-header-trailing .combat-chip, .stats-threshold-toggles button, .stats-threshold-toggles [role="button"], .stats-threshold-toggles input, .combat-inline-stepper button'
    );
    add(
      'thresholds.controls',
      toggles.length >= 2,
      `${toggles.length} controls`
    );
  }

  const core = getPanelRoot('core');
  if (core) {
    const text = core.textContent ?? '';
    const hasEvasion = /evasion/i.test(text);
    const hasProficiency = /proficiency/i.test(text);
    const hasControls = Boolean(
      core.querySelector('.stats-auto-chip, input, button[aria-label]')
    );
    add(
      'core.scores',
      hasEvasion && hasProficiency && hasControls,
      `evasion=${hasEvasion} proficiency=${hasProficiency} controls=${hasControls}`
    );
  }

  const experiences = getPanelRoot('experiences');
  if (experiences) {
    const hasContent =
      experiences.textContent?.trim().length > 20 ||
      experiences.querySelector('input, button, li');
    add('experiences.content', Boolean(hasContent));
  }

  for (const id of ['ancestry', 'community', 'class', 'subclass']) {
    const panel = getPanelRoot(id);
    const summary = panel?.querySelector(
      '.stats-heritage-summary-btn, .stats-heritage-read-shell, button'
    );
    add(
      `heritage.${id}.read-shell`,
      Boolean(summary && visibleRect(summary)),
      summary ? 'ok' : 'no tap-to-edit shell'
    );
  }

  const statsScope = flowSurface ?? gridHost;
  const tinyButtons = statsScope
    ? [...statsScope.querySelectorAll('button')].filter(btn => {
        if (
          btn.closest(
            '.combat-inline-stepper, .stats-auto-chip, .react-resizable-handle, .combat-grid-panel-toolbar'
          )
        ) {
          return false;
        }
        const r = btn.getBoundingClientRect();
        return r.width > 0 && (r.width < 14 || r.height < 14);
      })
    : [];
  add(
    'a11y.tiny-buttons',
    tinyButtons.length === 0,
    tinyButtons.length ? `${tinyButtons.length} under 14px` : ''
  );

  const clippedCards = [
    ...document.querySelectorAll('.build-vital-card'),
  ].filter(card => {
    const style = getComputedStyle(card);
    if (style.overflow === 'visible') return false;
    return card.scrollHeight > card.clientHeight + 6;
  });
  add(
    'vitals.clipped-cards',
    clippedCards.length === 0,
    clippedCards.length ? `${clippedCards.length} clipped` : ''
  );

  const panelCount = isGrid
    ? document.querySelectorAll('.combat-grid-panel').length
    : EXPECTED_PANELS.filter(id => getPanelRoot(id)).length;

  return {
    checks,
    meta: {
      width: window.innerWidth,
      height: window.innerHeight,
      layoutMode,
      panelCount,
    },
  };
}

/**
 * @param {import('playwright').Page} page
 */
export async function runStatsSectionAudit(page) {
  return runBatchAudit(page, statsSectionAuditSource);
}

/**
 * @param {import('playwright').Page} page
 * @param {string} name
 * @param {() => Promise<void>} fn
 * @param {(n: string) => void} pass
 * @param {(n: string, d: string) => void} fail
 */
export async function tryStep(page, name, fn, pass, fail, outDir) {
  try {
    await fn();
    pass(name);
  } catch (err) {
    fail(name, err instanceof Error ? err.message : String(err));
    if (outDir) {
      const slug = name.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      await page
        .screenshot({ path: `${outDir}/interaction-fail-${slug}.png` })
        .catch(() => {});
    }
  }
}
