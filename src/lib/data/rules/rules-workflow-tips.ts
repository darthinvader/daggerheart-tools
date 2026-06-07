import type { RulesProgressTrack } from '@/lib/rules-progress/types';

export interface RulesWorkflowTip {
  id: string;
  title: string;
  body: string;
  audience: RulesProgressTrack | 'both';
}

export const RULES_BROWSER_TIPS: RulesWorkflowTip[] = [
  {
    id: 'browse-vs-read',
    title: 'Browse vs Read mode',
    body: 'Browse shows a list + detail panel (great for lookup). Read mode expands sections inline — best for your first full pass.',
    audience: 'both',
  },
  {
    id: 'ticks',
    title: 'Green ticks = read',
    body: 'A checkmark appears when you open a section. The 5 most recent reads glow brighter so you can jump back quickly.',
    audience: 'both',
  },
  {
    id: 'keyboard',
    title: 'Keyboard shortcuts',
    body: 'Use ↑ ↓ to move between sections in the list. Press Escape to clear selection on desktop.',
    audience: 'both',
  },
  {
    id: 'player-path',
    title: 'New player? Follow the path',
    body: 'Start with Core Mechanics → Character Creation → Combat. Each step builds on the last — no need to read everything at once.',
    audience: 'player',
  },
  {
    id: 'hope-fear',
    title: 'Hope & Fear are central',
    body: "When learning rolls, focus on what Hope and Fear do on success and failure — they drive most of the game's momentum.",
    audience: 'player',
  },
  {
    id: 'gm-fear',
    title: 'GM: learn Fear economy early',
    body: 'Read the GM Guide section on Fear before running combat. Spending Fear is how you make scenes react to the players.',
    audience: 'gm',
  },
  {
    id: 'references',
    title: 'Pair rules with references',
    body: 'This guide explains how things work. Use SRD References for exact stat blocks, cards, and gear while you play.',
    audience: 'both',
  },
  {
    id: 'sync',
    title: 'Sign in to keep progress',
    body: 'Reading progress saves locally. Sign in to sync across devices and never lose your place.',
    audience: 'both',
  },
];

export const RULES_INDEX_WELCOME = {
  player: {
    headline: 'Welcome, adventurer',
    steps: [
      'Pick the Player path below — it orders topics for your first character.',
      'Use Read mode on Core Mechanics for a guided first pass.',
      'Open sections you care about; green ticks track what you have covered.',
      'Jump to SRD References when you need class or equipment details.',
    ],
  },
  gm: {
    headline: 'Welcome, Game Master',
    steps: [
      'Follow the GM path — core loop first, then principles and encounters.',
      'Browse mode is ideal when prepping a specific rule at the table.',
      'Recent history shows your last five sections across all topics.',
      'Cross-link to Adversaries & GM Moves references when building scenes.',
    ],
  },
};
