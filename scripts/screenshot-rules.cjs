const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const outputDir = path.join('visual-qa', 'rules-revision-screenshots');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const baseUrl = 'http://localhost:5173';

const pages = [
  {
    id: 'character-creation',
    title: 'Character Creation',
    sections: [
      { id: 'session-zero', title: 'Session Zero & Concept' },
      { id: 'class-subclass', title: 'Choose Class & Subclass' },
      { id: 'heritage', title: 'Heritage: Ancestry & Community' },
      { id: 'traits', title: 'Assign Traits' },
      { id: 'vitals', title: 'Vitals: Evasion, HP, Stress' },
      { id: 'starting-gear', title: 'Starting Equipment' },
    ],
  },
  {
    id: 'core-mechanics',
    title: 'Core Mechanics',
    sections: [
      { id: 'flow', title: 'Flow of the Game' },
      { id: 'spotlight', title: 'The Spotlight & Moves' },
      { id: 'duality', title: 'Duality Dice: Hope & Fear' },
      { id: 'action-rolls', title: 'Action Rolls' },
      { id: 'spellcasting', title: 'Spellcasting & Spellcast Rolls' },
      { id: 'advantage-disadvantage', title: 'Advantage & Disadvantage' },
      { id: 'reaction-rolls', title: 'Reaction Rolls' },
      { id: 'group-tag-team', title: 'Group Actions & Tag Team Rolls' },
      { id: 'domain-cards', title: 'Domain Cards: Loadout & Vault' },
      { id: 'hope-uses', title: 'Spending Hope' },
      { id: 'stress-hp', title: 'Stress & Thresholds' },
    ],
  },
  {
    id: 'combat',
    title: 'Combat & Consequences',
    sections: [
      { id: 'narrative-combat', title: 'Narrative Combat Flow' },
      { id: 'attacks', title: 'Attacks & Damage Rolls' },
      { id: 'damage-proficiency', title: 'Damage, Proficiency, & Unarmed Attacks' },
      { id: 'damage-types', title: 'Damage Types, Direct Damage, & Resistance' },
      { id: 'armor-thresholds', title: 'Armor & Thresholds' },
      { id: 'conditions', title: 'Conditions & Vulnerable' },
      { id: 'range-targets', title: 'Range, Targets, & Groups' },
      { id: 'movement-cover', title: 'Movement, Cover, & Line of Sight' },
      { id: 'death', title: 'Death & Last Moves' },
    ],
  },
  {
    id: 'downtime-advancement',
    title: 'Downtime & Advancement',
    sections: [
      { id: 'downtime', title: 'Downtime Moves' },
      { id: 'leveling', title: 'Leveling Up' },
      { id: 'equipment-gold', title: 'Equipment & Gold' },
      { id: 'optional', title: 'Optional Rules' },
    ],
  },
  {
    id: 'gm-guide',
    title: 'GM Guide',
    sections: [
      { id: 'gm-principles', title: 'GM Principles' },
      { id: 'best-practices', title: 'Best Practices' },
      { id: 'making-moves', title: 'Making GM Moves' },
      { id: 'pitfalls', title: 'Pitfalls to Avoid' },
      { id: 'fear-economy', title: 'Fear Economy & GM Moves' },
      { id: 'setting-difficulty', title: 'Setting Difficulty' },
      { id: 'countdowns', title: 'Countdowns' },
      { id: 'optional-gm', title: 'Optional GM Mechanics' },
      { id: 'session-zero', title: 'Session Zero & Safety' },
    ],
  },
  {
    id: 'adversaries-environments',
    title: 'Adversaries & Environments',
    sections: [
      { id: 'stat-blocks', title: 'Stat Block Breakdown' },
      { id: 'roles', title: 'Adversary Roles' },
      { id: 'adversary-rolls', title: 'Adversary Rolls' },
      { id: 'features', title: 'Features: Actions, Reactions, Passives' },
      { id: 'fear-features', title: 'Fear Features' },
      { id: 'battle-points', title: 'Battle Points' },
      { id: 'environments', title: 'Environments' },
    ],
  },
  {
    id: 'campaign-frames',
    title: 'Campaign Frames',
    sections: [
      { id: 'what-is', title: 'What Is a Campaign Frame?' },
      { id: 'complexity', title: 'Complexity Rating' },
      { id: 'using-frame', title: 'Using a Frame' },
      { id: 'session-zero', title: 'Session Zero Questions' },
    ],
  },
];

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    headless: true,
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  // Screenshot index page
  console.log('Navigating to /rules...');
  await page.goto(`${baseUrl}/rules`, {
    timeout: 30000,
    waitUntil: 'domcontentloaded',
  });
  await page.waitForSelector('h1', { timeout: 30000 });
  await page.screenshot({
    path: path.join(outputDir, 'rules-index.png'),
    fullPage: true,
  });
  console.log('Captured rules-index.png');

  for (const p of pages) {
    console.log(`Navigating to /rules/${p.id}...`);
    await page.goto(`${baseUrl}/rules/${p.id}`, {
      timeout: 30000,
      waitUntil: 'domcontentloaded',
    });
    await page.waitForSelector('[data-slot="card"]', { timeout: 30000 });
    await page.screenshot({
      path: path.join(outputDir, `${p.id}.png`),
      fullPage: true,
    });
    console.log(`Captured ${p.id}.png`);

    for (const s of p.sections) {
      console.log(`  Opening section: ${s.title}`);
      const cardTitle = page.locator('[data-slot="card-title"]', {
        hasText: s.title,
      });
      await cardTitle.first().waitFor({ state: 'visible' });
      await cardTitle.first().click();

      // Wait for the desktop detail panel (aside) to appear
      const panel = page.locator('aside');
      await panel.waitFor({ state: 'visible', timeout: 10000 });
      await page.waitForTimeout(300);

      await page.screenshot({
        path: path.join(outputDir, `${p.id}-${s.id}.png`),
        fullPage: true,
      });
      console.log(`  Captured ${p.id}-${s.id}.png`);

      // Close the panel
      await panel.locator('button').first().click();
      await panel.waitFor({ state: 'hidden', timeout: 10000 });
    }
  }

  await browser.close();
  console.log('All screenshots captured in', outputDir);
})();
