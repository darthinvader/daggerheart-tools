/* eslint-disable max-lines */
export interface RulesTag {
  label: string;
  description: string;
  tone?: 'info' | 'warning' | 'success';
}

export interface RuleSection {
  id: string;
  title: string;
  iconKey: string;
  summary: string;
  bullets: string[];
  details?: string[];
  mechanics?: string[];
  math?: string[];
  examples?: string[];
  tips?: string[];
  cautions?: string[];
  tags?: RulesTag[];
  relatedSections?: Array<{
    pageId: string;
    sectionId: string;
    label: string;
  }>;
}

export interface RulesPage {
  id: string;
  title: string;
  iconKey: string;
  description: string;
  gradient: string;
  quickFacts?: Array<{ label: string; value: string; tooltip?: string }>;
  sections: RuleSection[];
}

export interface RulesIndexCard {
  to: string;
  title: string;
  description: string;
  iconKey: string;
  gradient: string;
  accent: string;
  tint: string;
}

export const RULES_INDEX_CARDS: RulesIndexCard[] = [
  {
    to: '/rules/character-creation',
    title: 'Character Creation',
    description:
      'Step-by-step flow for building heroes: class, heritage, traits, and starting gear.',
    iconKey: 'characterCreation',
    gradient: 'from-pink-500 to-rose-600',
    accent: 'text-pink-600 dark:text-pink-400',
    tint: 'bg-pink-500/10',
  },
  {
    to: '/rules/core-mechanics',
    title: 'Core Mechanics',
    description:
      'Spotlight, moves, Duality Dice, Hope/Fear, and the action roll loop.',
    iconKey: 'rolling',
    gradient: 'from-indigo-500 to-violet-600',
    accent: 'text-indigo-600 dark:text-indigo-400',
    tint: 'bg-indigo-500/10',
  },
  {
    to: '/rules/combat',
    title: 'Combat & Consequences',
    description:
      'Narrative combat flow, damage, thresholds, conditions, and death moves.',
    iconKey: 'combat',
    gradient: 'from-amber-500 to-orange-600',
    accent: 'text-amber-600 dark:text-amber-400',
    tint: 'bg-amber-500/10',
  },
  {
    to: '/rules/downtime-advancement',
    title: 'Downtime & Advancement',
    description:
      'Healing, recovery, leveling up, and how gear and gold fit in.',
    iconKey: 'camping',
    gradient: 'from-emerald-500 to-teal-600',
    accent: 'text-emerald-600 dark:text-emerald-400',
    tint: 'bg-emerald-500/10',
  },
  {
    to: '/rules/gm-guide',
    title: 'GM Guide',
    description:
      'Principles, best practices, pitfalls, and Fear economy guidance.',
    iconKey: 'navigation',
    gradient: 'from-sky-500 to-cyan-600',
    accent: 'text-sky-600 dark:text-sky-400',
    tint: 'bg-sky-500/10',
  },
  {
    to: '/rules/adversaries-environments',
    title: 'Adversaries & Environments',
    description: 'Stat blocks, roles, features, and encounter building points.',
    iconKey: 'adversaries',
    gradient: 'from-red-500 to-rose-600',
    accent: 'text-red-600 dark:text-red-400',
    tint: 'bg-red-500/10',
  },
  {
    to: '/rules/campaign-frames',
    title: 'Campaign Frames',
    description:
      'Start a campaign with frames, complexity ratings, and session zero tools.',
    iconKey: 'worldbuilding',
    gradient: 'from-violet-500 to-fuchsia-600',
    accent: 'text-violet-600 dark:text-violet-400',
    tint: 'bg-violet-500/10',
  },
];

export const RULES_PAGES: Record<string, RulesPage> = {
  'character-creation': {
    id: 'character-creation',
    title: 'Character Creation',
    iconKey: 'characterCreation',
    description:
      'Build a hero by collaborating on tone, choosing a class and heritage, and setting your starting kit.',
    gradient: 'from-pink-500 via-rose-500 to-orange-500',
    quickFacts: [
      {
        label: 'Start at Level',
        value: '1',
        tooltip:
          'Most campaigns begin at level 1 unless your table agrees otherwise.',
      },
      {
        label: 'Trait Modifiers',
        value: '+2, +1, +1, 0, 0, −1',
        tooltip:
          'Assign these six modifiers to Agility, Strength, Finesse, Instinct, Presence, and Knowledge at character creation.',
      },
      {
        label: 'Stress',
        value: '6',
        tooltip: 'All classes begin with 6 Stress slots.',
      },
    ],
    sections: [
      {
        id: 'session-zero',
        title: 'Session Zero & Concept',
        iconKey: 'socialContract',
        summary:
          'Before building characters, talk through expectations and decide the tone of your campaign together as a table.',
        bullets: [
          'Discuss the campaign premise and align on what everyone wants from play.',
          'Share initial character concepts so roles, relationships, and party connections can take shape early.',
          'Use safety tools (lines and veils, the X-Card, or check-ins) to set clear boundaries.',
          'Use CATS (Concept, Aim, Tone, Subject matter) to structure the conversation.',
        ],
        details: [
          'Confirm practical matters: session length, scheduling cadence, and how the table handles player absences.',
          'Create starting bonds or a shared backstory so the party feels connected from session one.',
          'Agree on tone — heroic and epic, gritty survival, whimsical adventure, or a blend — and how the group will handle darker themes.',
          'Decide which optional rules (massive damage, defined ranges, spotlight trackers, gold coins) the table will use.',
        ],
        mechanics: [
          'Session zero is where you choose the campaign frame, which provides a pitch, themes, principles, distinctions, and mechanical hooks.',
          'Establish what "rulings over rules" means for your table: the GM interprets the fiction and mechanics work in service of the story.',
          'Agree on how to handle disagreements: pause the scene, discuss briefly, make a ruling, then revisit after the session if needed.',
        ],
        examples: [
          '"We want a heroic tone with occasional horror moments — no graphic torture or harm to children."',
          '"We\'re okay with character death, but we want the GM to telegraph lethal danger before it happens."',
          '"Let\'s use the Witherwild campaign frame. We like epic fantasy with whimsical and uncanny elements."',
        ],
        tips: [
          'Bring one bold character idea and one flexible backup so the party can find complementary roles quickly.',
          'Invite players to co-author parts of the world during session zero — it builds investment and shared ownership.',
        ],
      },
      {
        id: 'class-subclass',
        title: 'Choose Class & Subclass',
        iconKey: 'safetyTools',
        summary:
          'Your class defines your core role in the party. Your subclass focuses that role into a specific fantasy and set of mechanics.',
        bullets: [
          'Pick the class that matches how you want to solve problems and contribute in and out of combat.',
          'Select a subclass (also called a foundation) that sharpens your identity — each subclass grants a foundation domain card.',
          'Record all class features on your character sheet, since many are always-on passives.',
        ],
        details: [
          'Each class comes with a unique set of features: some are always active, others cost Hope or Stress, and many trigger on specific roll outcomes.',
          'Spellcasting classes gain the Spellcast trait, which allows them to make Spellcast rolls using that trait instead of a standard trait.',
          'Some subclasses define your starting equipment, Evasion, HP, Stress, or domain card loadout.',
          'Multiclassing becomes available at higher levels as a level-up option at Tiers 3 and 4.',
        ],
        mechanics: [
          'Class features never "turn off" unless they state a limited number of uses, a cost (Hope/Stress), or a rest requirement.',
          'Subclass foundation cards do not count against your domain card loadout limit of 5.',
          'Spellcast rolls follow the same rules as action rolls but use the Spellcast trait and require a specific spell or magical ability.',
        ],
        examples: [
          'A Guardian (Stalwart) starts with Evasion 8, 8 HP, and the "Take Cover" feature that protects nearby allies.',
          'A Wizard (School of Knowledge) gains a Spellcast trait and a signature technique for magical research.',
          'A Rogue (Shadow) gains features for stealth, ambushes, and exploiting vulnerable targets.',
        ],
        tags: [
          {
            label: 'Class Feature',
            description:
              'Always-on abilities unique to your class. Some cost Hope or Stress to activate.',
          },
          {
            label: 'Foundation Card',
            description:
              'A domain card granted by your subclass that is always in your loadout and does not count against your limit.',
          },
        ],
      },
      {
        id: 'heritage',
        title: 'Heritage: Ancestry & Community',
        iconKey: 'worldInfo',
        summary:
          'Your heritage combines an ancestry (your physical lineage) with a community (your cultural upbringing) to shape who your character is.',
        bullets: [
          'Choose one ancestry — each provides a primary feature, a secondary feature, physical characteristics, and typical height/lifespan.',
          'Choose one community — each provides a feature and a set of common personality traits that reflect your upbringing.',
          'Record both choices under Heritage on your character sheet.',
        ],
        details: [
          'Ancestry features are mechanical benefits: Clanks are Efficient (choose a long rest move during a short rest), Drakona have Scales (mark a Stress to reduce Severe damage by 1 HP) and Elemental Breath, Daemons can Shapeshift into an animal form, and so on.',
          'Community features often grant advantage on specific types of rolls: Highborne get advantage when consorting with nobles or negotiating prices; Loreborne get advantage on history, culture, and politics rolls; Orderborne get advantage when investigating crimes or recalling legal codes.',
          "Heritage informs your character's looks, values, goals, and how they relate to the world. Flavor is flexible — describe your ancestry and community however fits your vision, as long as the mechanics remain unchanged.",
          'Languages are shared across the table by default; your table can decide otherwise during session zero.',
        ],
        mechanics: [
          'Ancestry and community features can grant rerolls, advantage, bonus damage, natural armor, or unique actions.',
          'Your community choice often creates roleplay hooks, starting contacts, and faction ties that the GM can weave into the story.',
        ],
        tips: [
          "Let your ancestry and community inform your character's appearance, voice, mannerisms, and social connections.",
          'Ask yourself: How does my character feel about their community? Did they embrace it, rebel against it, or leave it behind?',
        ],
      },
      {
        id: 'traits',
        title: 'Assign Traits',
        iconKey: 'coreStats',
        summary:
          'Six traits drive every action roll: Agility, Strength, Finesse, Instinct, Presence, and Knowledge.',
        bullets: [
          'Take the starting modifiers +2, +1, +1, 0, 0, −1 and assign each to a different trait.',
          'Agility covers speed, reflexes, balance, and acrobatic maneuvers.',
          'Strength covers raw physical power — lifting, smashing, grappling, and climbing.',
          'Finesse covers precision, dexterity, and fine motor control — tinkering, hiding, and delicate manipulation.',
          'Instinct covers perception, intuition, and awareness of your surroundings.',
          'Presence covers force of personality, charm, social influence, and performance.',
          'Knowledge covers education, memory, analysis, and the ability to learn.',
        ],
        details: [
          'Consider your weapon and strategy when placing bonuses. A melee warrior probably wants high Strength; an archer or rogue likely leans on Finesse or Agility.',
          'If a rule references your trait value (e.g., "place tokens equal to a trait") and that trait is negative, you typically place 0 tokens.',
          'You can later rearrange traits if the table agrees, but the default assumption is that these choices are permanent until modified by level-up options.',
          'At certain levels, you gain the option to increase two unmarked traits by +1 and mark them. At levels 5 and 8, all marks on traits are cleared and you can mark them again.',
        ],
        math: [
          'Starting array: +2, +1, +1, 0, 0, −1. Each modifier is assigned to one of the six traits.',
          'Action roll total = Hope Die + Fear Die + relevant trait modifier + any other bonuses.',
        ],
        tags: [
          {
            label: 'Trait Roll',
            description:
              'Any action roll where you add one of your six trait modifiers to the total.',
          },
        ],
      },
      {
        id: 'vitals',
        title: 'Vitals: Evasion, HP, Stress',
        iconKey: 'hitPoints',
        summary:
          'Your survivability stats are set by your class and modified by your armor, level, and other choices.',
        bullets: [
          'Evasion is the target number adversaries must meet or beat to hit you with an attack roll.',
          'Hit Points (HP) track physical harm. When your last HP is marked, you must make a death move.',
          'Stress tracks mental and physical strain. Mark Stress to power abilities, cast spells, or accept consequences.',
          'Your class determines your starting Evasion, HP, and Stress values.',
        ],
        details: [
          'Adversaries make attack rolls with a d20 + their Attack Modifier against your Evasion. If the total meets or beats your Evasion, the attack hits.',
          'Your Evasion can be modified by domain cards, conditions, armor, and level-up options.',
          'If you must mark Stress but have no empty Stress slots remaining, mark 1 HP instead.',
          'When all of your Stress slots are marked, you become Vulnerable. You remain Vulnerable until you clear at least 1 Stress.',
          'While Vulnerable, attack rolls against you have advantage.',
        ],
        mechanics: [
          'Damage is threshold-based: compare incoming damage to your Major and Severe thresholds (from armor + your level).',
          'Damage below Major threshold = mark 1 HP. Damage at or above Major but below Severe = mark 2 HP. Damage at or above Severe = mark 3 HP.',
          'Armor slots can be spent after you know the damage amount to reduce the incoming damage.',
        ],
        math: [
          'Damage thresholds: values less than Major → 1 HP; greater than or equal to Major but less than Severe → 2 HP; greater than or equal to Severe → 3 HP.',
          'Armor thresholds increase by your current level.',
        ],
        tags: [
          {
            label: 'Evasion',
            description:
              'Target number an adversary must meet or beat with their attack roll to hit you.',
          },
          {
            label: 'Thresholds',
            description:
              'Major and Severe damage thresholds come from your armor and increase by your level.',
          },
          {
            label: 'Vulnerable',
            description:
              'When all Stress slots are filled, you become Vulnerable. Attack rolls against you have advantage.',
            tone: 'warning',
          },
        ],
        relatedSections: [
          {
            pageId: 'combat',
            sectionId: 'armor-thresholds',
            label: 'Armor & Thresholds',
          },
          {
            pageId: 'core-mechanics',
            sectionId: 'stress-hp',
            label: 'Stress & Thresholds',
          },
        ],
      },
      {
        id: 'starting-gear',
        title: 'Starting Equipment',
        iconKey: 'inventory',
        summary:
          'Choose your weapons, armor, and adventuring gear — these define your early combat and utility options.',
        bullets: [
          'Choose a loadout: either a two-handed primary weapon, or a one-handed primary weapon plus a secondary weapon (or shield).',
          'Equip one set of armor. Armor sets your Major and Severe damage thresholds and provides Armor Slots.',
          'Record your Proficiency (starts at 1 for all level 1 characters), weapon damage dice, and any special features.',
        ],
        details: [
          'Your Proficiency determines how many damage dice you roll with weapons: damage = (Proficiency)dX + modifiers. At level 1, Proficiency is 1, so you roll 1dX.',
          'Armor Slots can be spent to reduce incoming damage. When you take damage, you can mark an Armor Slot to reduce the damage by one threshold category. Slots are restored during rests.',
          'Starting weapons are normally Tier 1 equipment from the primary and secondary weapon lists.',
          'Weapons have range bands (Melee, Very Close, Close, Far), damage dice, and features like Reliable, Two-Handed, or special on-hit effects.',
        ],
        mechanics: [
          'Primary weapons include swords, axes, bows, staves, and more — each with distinct damage, range, and features.',
          'Secondary weapons include daggers, throwing knives, shields, and off-hand tools.',
          'Armor types (light, medium, heavy) offer different thresholds and slot counts. Heavier armor grants better protection but may impose disadvantage on Agility rolls.',
        ],
        tips: [
          'Flavor your gear freely — a "longsword" can be a katana, a family heirloom blade, or a bone-carved ritual weapon. Only the mechanics need to stay the same.',
          'Consider synergy: a shield in your secondary hand can block damage, while a dagger gives you a backup melee option and throwing range.',
        ],
      },
    ],
  },
  'core-mechanics': {
    id: 'core-mechanics',
    title: 'Core Mechanics',
    iconKey: 'rolling',
    description:
      'Learn the spotlight loop, Duality Dice, Hope/Fear, and how action rolls resolve.',
    gradient: 'from-indigo-500 via-violet-500 to-fuchsia-500',
    quickFacts: [
      {
        label: 'Duality Dice',
        value: '2d12',
        tooltip:
          'Every action roll uses one Hope die and one Fear die, rolled together.',
      },
      {
        label: 'Hope Cap',
        value: '6',
        tooltip:
          'You can hold up to 6 Hope at a time. It carries over between sessions.',
      },
      {
        label: 'Critical Success',
        value: 'Doubles',
        tooltip:
          "When both d12s show the same number, it's a critical success. Gain a Hope and clear a Stress.",
      },
    ],
    sections: [
      {
        id: 'flow',
        title: 'Flow of the Game',
        iconKey: 'actionTokens',
        summary:
          'The game flows as a conversation. The GM describes the situation, players say what their characters do, and dice are rolled only when the outcome is uncertain and the stakes matter.',
        bullets: [
          'Step 1: The GM narrates the current situation — what the characters see, hear, and sense.',
          'Step 2: Players ask clarifying questions and describe what their characters attempt to do.',
          'Step 3: If the outcome is uncertain and the stakes matter, the table agrees on a move and the player makes an action roll.',
          'Step 4: The dice are interpreted, the outcome is narrated, and the spotlight shifts as the scene changes.',
        ],
        details: [
          'Not every action needs a roll. If something is trivially easy or flat-out impossible, just narrate what happens. Rolls are reserved for moments of tension and meaningful risk.',
          'Every roll should change the situation in some way. Even a failure should move the story forward — "fail forward" means the world reacts, new complications arise, or the path forward shifts.',
          'The fiction always leads. Mechanics step in only when outcomes are uncertain. If the GM says "the dragon breathes fire and the room ignites," players don\'t roll to see if they burn — they react to the new reality.',
        ],
        mechanics: [
          'The GM can answer player questions directly or call for a roll when the answer depends on character skill and luck.',
          'Players can influence the world by answering the GM\'s questions. When the GM asks "What do you see in this city that reminds you of home?", the player\'s answer becomes truth.',
        ],
        examples: [
          '"The rope bridge sways violently in the storm. Give me an Agility roll to cross it — Difficulty 15 because the wind is fierce and the planks are slick with rain."',
          '"You want to recall the noble\'s family crest? That\'s a Knowledge roll, Difficulty 10. Your Experience as a Courtier would apply here."',
        ],
      },
      {
        id: 'spotlight',
        title: 'The Spotlight & Moves',
        iconKey: 'experiences',
        summary:
          'There is no rigid turn order — the spotlight shifts naturally to whoever is acting in the fiction. In combat and out, the same conversational flow applies.',
        bullets: [
          'When you are in the spotlight, describe what your character does — this is your move.',
          'For low-stakes actions where the outcome is not in doubt, the move succeeds automatically — no roll needed.',
          'For high-stakes actions where the outcome is uncertain, the GM sets a Difficulty and calls for an action roll.',
          'After the roll resolves and consequences are narrated, the spotlight moves to whoever makes sense next in the fiction.',
        ],
        details: [
          'There is no fixed initiative order and no "action economy" of movement, bonus action, and standard action. The spotlight follows the narrative.',
          'Combat uses the same conversational flow as exploration and social scenes.',
          "The GM can spend Fear to spotlight adversaries out of narrative sequence — interrupting the players' flow to show an enemy acting.",
          'For groups that prefer more structure, optional spotlight tracker rules add a loose turn framework while keeping the narrative-first feel.',
        ],
        mechanics: [
          'GM moves often trigger after a roll with Fear or a failed action roll. See the GM Guide for the full list of GM moves.',
          'The spotlight can shift to an adversary when the GM spends Fear, when a player hands the GM a golden opportunity, or when the players look to the GM for what happens next.',
        ],
        tags: [
          {
            label: 'Move',
            description:
              'Any meaningful character action that advances the story. Moves can succeed automatically or require an action roll.',
          },
          {
            label: 'Spotlight',
            description:
              'The narrative focus — whoever is currently acting in the fiction holds the spotlight.',
          },
        ],
      },
      {
        id: 'duality',
        title: 'Duality Dice: Hope & Fear',
        iconKey: 'domainCards',
        summary:
          'Every action roll uses two twelve-sided dice — one represents Hope (the chance for things to go your way) and one represents Fear (the risk of complications). ',
        bullets: [
          'Roll both d12s together and add them to your trait modifier and any bonuses.',
          'After the roll, compare the Hope die to the Fear die. Whichever is higher determines whether you gain Hope (player resource) or the GM gains Fear (GM resource).',
          "When both dice match (doubles), it's a critical success. You gain a Hope, clear 1 Stress, and the GM narrates an especially favorable outcome.",
        ],
        details: [
          'Hope with a success ("Yes, and..."): you achieve your goal and gain 1 Hope. The player describes their success, then the GM shows how the world reacts.',
          "Hope with a failure (\"No, but...\"): you don't achieve your goal, but you gain 1 Hope. The GM introduces a minor complication or consequence — you don't get what you want, but you're not helpless.",
          'Fear with a success ("Yes, but..."): you achieve your goal, but the GM gains 1 Fear. The GM introduces a complication — you succeed, but at a cost.',
          'Fear with a failure ("No, and..."): you don\'t achieve your goal and the GM gains 1 Fear. The GM introduces a major complication or direct consequence.',
          'Critical success (doubles): you gain a Hope, clear 1 Stress, and achieve your goal with an extra benefit.',
          'Hope carries over between sessions but caps at 6. You can never hold more than 6 Hope at once.',
          'Fear carries over between sessions and caps at 12. The GM can spend Fear at any time to power adversary moves, spotlight enemies, or trigger Fear Features.',
        ],
        mechanics: [
          'Spend Hope to: Help an Ally (give them advantage), use an Experience (add its bonus to your roll), trigger a Hope Feature (class-specific power), or fund a Tag Team roll (3 Hope, once per session).',
          "Spend Fear to: spotlight an adversary, add an adversary's Experience to their Difficulty or roll, trigger a Fear Feature, or make a scene-defining GM move.",
        ],
        tips: [
          "Don't hoard Hope — it's meant to be spent. Using Hope to help allies and trigger features creates exciting team moments.",
          "GMs: Don't hoard Fear either! Spending Fear drives dramatic tension. A full Fear pool means missed opportunities for memorable complications.",
        ],
        tags: [
          {
            label: 'Hope',
            description:
              'Player resource gained when the Hope die is higher. Spend on Help an Ally, Experiences, Tag Team, and Hope Features. Caps at 6.',
            tone: 'success',
          },
          {
            label: 'Fear',
            description:
              'GM resource gained when the Fear die is higher. Spend to spotlight adversaries, power Fear Features, and complicate scenes. Caps at 12.',
            tone: 'warning',
          },
          {
            label: 'Critical Success',
            description:
              'When both d12s show the same number. Gain a Hope, clear 1 Stress, and the outcome is especially favorable.',
            tone: 'success',
          },
        ],
        relatedSections: [
          {
            pageId: 'core-mechanics',
            sectionId: 'hope-uses',
            label: 'Spending Hope',
          },
          {
            pageId: 'gm-guide',
            sectionId: 'fear-economy',
            label: 'Fear Economy',
          },
        ],
      },
      {
        id: 'action-rolls',
        title: 'Action Rolls',
        iconKey: 'hopeAndFear',
        summary:
          'When a character attempts something risky with an uncertain outcome, the GM calls for an action roll. The four-step resolution keeps every roll fast and clear.',
        bullets: [
          'Step 1 — Pick the trait: Player and GM agree which of the six traits (Agility, Strength, Finesse, Instinct, Presence, Knowledge) applies to the action.',
          'Step 2 — Set the Difficulty: The GM chooses a target number the player must meet or beat. The Difficulty ladder ranges from 5 (Very Easy) to 30 (Nearly Impossible).',
          'Step 3 — Add modifiers: Apply the trait modifier, any relevant Experience bonus, advantage (+d6), disadvantage (−d6), and other bonuses or penalties.',
          'Step 4 — Roll and resolve: Roll 2d12 + modifiers. Compare Hope vs Fear, determine success/failure, and narrate the outcome.',
        ],
        details: [
          'Advantage adds a d6 to your total. Disadvantage subtracts a d6 from your total. Multiple sources of advantage or disadvantage do not stack — they cancel to a single net die, or neither if both apply equally.',
          'Experiences add a flat +2 bonus (or higher if upgraded) when they directly apply to the action. Using an Experience costs 1 Hope.',
          'The GM can declare Difficulty openly ("The lock is Difficulty 15") or keep it secret based on table preference. Either way, the roll resolves the same.',
          'Some class features and domain cards allow you to modify rolls after seeing the result — follow the specific wording on each feature.',
        ],
        mechanics: [
          'Action Total = Hope Die + Fear Die + Trait Modifier + Experience bonus (if any) + advantage die (if any).',
          'If the total meets or beats the Difficulty, the action succeeds.',
          'After rolling, check which die is higher to determine Hope/Fear, then resolve the outcome using the Duality Dice results.',
        ],
        math: [
          'Action Total = d12 (Hope) + d12 (Fear) + Trait Modifier + Experience + advantage/penalty dice.',
          'Difficulty ladder: 5 (Very Easy), 10 (Easy), 15 (Average), 20 (Hard), 25 (Very Hard), 30 (Nearly Impossible).',
        ],
        tags: [
          {
            label: 'Difficulty',
            description:
              'Target number the action total must meet or beat. Set by the GM based on the fiction and risk.',
          },
          {
            label: 'Action Roll',
            description:
              'The core resolution mechanic: 2d12 + trait + bonuses vs Difficulty. Used whenever outcomes are uncertain and stakes matter.',
          },
        ],
      },
      {
        id: 'spellcasting',
        title: 'Spellcasting & Spellcast Rolls',
        iconKey: 'domainCards',
        summary:
          'Spellcasting uses a dedicated Spellcast trait. You can only produce magical effects when you have a spell, domain card, or class feature that specifically allows it.',
        bullets: [
          'Spellcast rolls are action rolls that use the Spellcast trait instead of one of the six standard traits.',
          'To cast a spell, you must have a feature, domain card, or ability that describes the specific magical effect you can produce.',
          'Spells with no listed duration last until you dismiss them, you cast another concentration spell, or the fiction changes in a way that would end the effect.',
          'The GM can spend a Fear to end a temporary spell or magical effect that has been active for a while.',
        ],
        details: [
          'Multiple ongoing spells can be maintained simultaneously unless a specific spell or feature says otherwise.',
          'Spellcast rolls interact with Hope and Fear the same way as any other action roll.',
          'Domain cards with the Spellcast tag require a Spellcast roll and often have a Difficulty listed on the card.',
          'Spellcast is available to classes with magical abilities — Wizard, Sorcerer, Druid, Seraph, and Bard all have access to Spellcast.',
        ],
        tags: [
          {
            label: 'Spellcast',
            description:
              'A dedicated trait for spellcasting action rolls. Only available to characters with the Spellcast trait from their class.',
          },
          {
            label: 'Domain Card',
            description:
              'Many spells are represented as domain cards that live in your loadout and can be swapped during rests.',
          },
        ],
      },
      {
        id: 'advantage-disadvantage',
        title: 'Advantage & Disadvantage',
        iconKey: 'conditions',
        summary:
          'Favorable circumstances add a d6 to your roll (advantage). Adverse circumstances subtract a d6 (disadvantage). They represent the environment, positioning, and help from allies.',
        bullets: [
          'Advantage: When circumstances favor your action — you have the high ground, a ally distracts the enemy, or you have a relevant tool — add a d6 to your action total.',
          "Disadvantage: When circumstances work against you — you're in darkness, the enemy has cover, or you're restrained — subtract a d6 from your action total.",
          'Multiple sources of advantage do not stack into multiple d6s. Multiple sources of disadvantage work the same way.',
          'If you have both advantage and disadvantage, they cancel out — roll neither the bonus d6 nor the penalty d6.',
        ],
        details: [
          'Help an Ally is the most common way to grant advantage: spend 1 Hope and describe how you assist to give an ally advantage on their roll.',
          'Adversaries use d20s for their advantage and disadvantage, gaining an extra d20 to roll (keeping the higher for advantage, lower for disadvantage).',
          'Conditions like Hidden impose disadvantage on rolls against you. Vulnerable grants advantage on rolls against you.',
        ],
        mechanics: [
          'Advantage and disadvantage are binary: you either have one, the other, or neither. There is no "double advantage" or "double disadvantage."',
        ],
        tags: [
          {
            label: 'Advantage',
            description:
              'Add a d6 to your action total. Reflects favorable positioning, help, or momentum.',
            tone: 'success',
          },
          {
            label: 'Disadvantage',
            description:
              'Subtract a d6 from your action total. Reflects adverse conditions, pressure, or risk.',
            tone: 'warning',
          },
        ],
      },
      {
        id: 'reaction-rolls',
        title: 'Reaction Rolls',
        iconKey: 'actionTokens',
        summary:
          'When a character must react instantly to a sudden danger — dodging a falling boulder, resisting a spell, catching a ledge — the GM calls for a reaction roll.',
        bullets: [
          'Reaction rolls use the same 2d12 + trait modifier formula as action rolls, against a Difficulty set by the GM or a feature.',
          'Reaction rolls do NOT generate Hope or Fear. The result is purely success or failure with no duality outcome.',
          'Allies cannot Help on a reaction roll — you must react on your own.',
          'Critical successes on reaction rolls do not clear Stress, since no Hope or Fear is generated.',
        ],
        details: [
          'Reaction rolls happen outside the normal spotlight flow. They are triggered by features, environments, or GM moves.',
          'The GM chooses which trait applies to the reaction. Example: an adversary\'s "Earth Eruption" action might call for an Agility reaction roll to avoid being knocked down.',
          'Bonuses from Experiences and other sources can be applied to reaction rolls just like action rolls — but you must declare them before rolling.',
        ],
        tags: [
          {
            label: 'Reaction Roll',
            description:
              'A quick d20 or 2d12 roll to resist or avoid a sudden hazard. No Hope or Fear is generated.',
          },
        ],
      },
      {
        id: 'group-tag-team',
        title: 'Group Actions & Tag Team Rolls',
        iconKey: 'actionTokens',
        summary:
          'When the whole party works together, group actions let one leader roll while everyone else contributes. Tag Team rolls let two PCs combine their efforts into one decisive moment.',
        bullets: [
          'Group Action: One PC leads and makes the main action roll. Every other PC involved makes a reaction roll using the same trait against the same Difficulty.',
          "Each reaction roll that succeeds adds +1 to the leader's total. Each failure subtracts −1.",
          'Tag Team Roll: Spend 3 Hope (once per session) for two PCs to roll simultaneously, then choose one of the two results for both characters.',
          'On a Tag Team attack, if the chosen result is a hit, both PCs roll their damage dice and combine the totals into one damage value.',
        ],
        details: [
          'For Tag Team rolls, if the result is Hope, both PCs gain 1 Hope. If the result is Fear, the GM gains 1 Fear for each PC involved.',
          'On a critical success during a Tag Team, both PCs clear 1 Stress.',
          'A Tag Team roll counts as a single action roll for the purpose of countdowns and other effects that track per-roll frequency.',
          'Group actions work well for stealth (one leader sneaks while others create a distraction), persuasion (one spokesperson with others backing them up), or coordinated physical feats.',
        ],
        tags: [
          {
            label: 'Tag Team',
            description:
              'Spend 3 Hope once per session for two PCs to combine their rolls into one powerful action.',
          },
          {
            label: 'Group Action',
            description:
              'One leader makes the main roll; everyone else reacts to contribute +1 (success) or −1 (failure).',
          },
        ],
      },
      {
        id: 'domain-cards',
        title: 'Domain Cards: Loadout & Vault',
        iconKey: 'domainCards',
        summary:
          'Domain cards represent your special abilities, spells, techniques, and equipment. They are organized into a loadout (active cards) and a vault (inactive cards).',
        bullets: [
          'You can have up to 5 domain cards in your loadout at a time. These are your ready-to-use abilities.',
          'Ancestry, community, and subclass foundation cards do NOT count toward the 5-card limit.',
          'You can swap cards between your loadout and vault at the start of a rest, before any downtime moves are made.',
          "Swapping a card mid-scene costs Stress equal to the card's Recall Cost (listed on each card).",
          'Some domain cards are placed permanently in the vault after use and cannot be reused.',
        ],
        details: [
          'Domain cards are organized by domain: Arcana, Blade, Bone, Codex, Grace, Midnight, Sage, Splendor, and Valor.',
          'Your class determines which domains you have access to. Multiclassing can grant access to additional domains.',
          'Use tokens on cards to track limited uses, charges, or ongoing effects that persist between scenes.',
          'At level-up, you can choose additional domain cards from domains you have access to.',
        ],
      },
      {
        id: 'hope-uses',
        title: 'Spending Hope',
        iconKey: 'hope',
        summary:
          'Hope is your primary player resource. You gain it when the Hope die is higher on an action roll, and you spend it to boost allies, activate Experiences, and trigger powerful class features.',
        bullets: [
          "Help an Ally (1 Hope): Describe how you assist an ally's action to give them advantage on their roll.",
          "Use an Experience (1 Hope per Experience): Add an Experience's bonus (+2 by default) to your action roll when the Experience is relevant. You can use multiple Experiences on the same roll by spending multiple Hope.",
          "Tag Team Roll (3 Hope, once per session): Combine two PCs' efforts into one powerful roll.",
          'Hope Features: Each class has unique abilities that cost Hope to activate — check your class features for specifics.',
        ],
        details: [
          'Hope gained on a roll can be spent immediately on effects that result from that same roll. For example, if you roll with Hope on an attack, you can immediately spend that Hope to activate a Hope Feature that enhances the attack.',
          'If multiple sources grant advantage, roll each d6 and keep the highest result. (This is a special exception to the normal advantage stacking rule — it applies specifically when Help an Ally combines with another advantage source.)',
          'Hope is a shared table conversation — ask your allies "Can anyone Help me with this?" before making a crucial roll.',
        ],
        mechanics: [
          'Hope cap: 6. You cannot hold more than 6 Hope.',
          'Hope is not lost between sessions. Start each session with whatever Hope you had at the end of the previous one.',
        ],
        math: [
          'Help an Ally: 1 Hope = grant advantage. Experience: 1 Hope = add +2 (or upgraded value). Tag Team: 3 Hope = combine two PCs.',
        ],
        tips: [
          'If you roll with Hope, consider spending it immediately — Hope is meant to flow, not be hoarded.',
          'A character at 6 Hope should urgently look for ways to spend it, since any additional Hope gains are wasted.',
        ],
        tags: [
          {
            label: 'Hope',
            description:
              'Player resource. Gain when Hope die is higher. Spend on helping allies, Experiences, Tag Team, and Hope Features.',
            tone: 'success',
          },
        ],
      },
      {
        id: 'stress-hp',
        title: 'Stress & Thresholds',
        iconKey: 'stress',
        summary:
          'Stress represents strain — physical, mental, and emotional. It is marked to power abilities and absorb consequences. Damage is measured against thresholds to determine how many HP you mark.',
        bullets: [
          'Mark Stress to activate class features, domain cards, or to accept narrative consequences the GM offers.',
          'When you must mark Stress but all Stress slots are already filled, mark 1 HP instead.',
          'When all Stress slots are marked, you become Vulnerable. While Vulnerable, attack rolls against you have advantage. You stop being Vulnerable as soon as you clear at least 1 Stress.',
          'Damage from attacks and hazards is compared to your Major and Severe thresholds to determine how many HP you mark.',
        ],
        details: [
          'Damage less than Major threshold → mark 1 HP.',
          'Damage greater than or equal to Major but less than Severe → mark 2 HP.',
          'Damage greater than or equal to Severe → mark 3 HP.',
          'Optional Massive Damage rule: if damage is greater than or equal to twice your Severe threshold, mark 4 HP.',
          'Armor slots can be spent when you take damage to reduce the damage by one threshold category. See the Combat page for full armor rules.',
          'Stress clears during rests. See the Downtime & Advancement page for rest mechanics.',
        ],
        mechanics: [
          'When you reach 0 HP (your last HP is marked), you must immediately make a death move. See the Combat page for death move options.',
          'Some abilities require marking Stress as a cost. If the ability would push you into Vulnerable, you must decide if the cost is worth it.',
        ],
        math: [
          'Damage < Major → 1 HP',
          'Major ≤ Damage < Severe → 2 HP',
          'Severe ≤ Damage < 2×Severe → 3 HP',
          'Damage ≥ 2×Severe (optional) → 4 HP',
        ],
        cautions: [
          'Overflow: If you must mark Stress with no slots left, you mark 1 HP instead. If this takes you to 0 HP, you must make a death move.',
          'Vulnerable is dangerous: attacks against you have advantage. Clear at least 1 Stress as soon as possible.',
        ],
        tags: [
          {
            label: 'Stress',
            description:
              'Marked for strain and ability costs. Full Stress = Vulnerable. Overflow converts to HP loss.',
            tone: 'warning',
          },
          {
            label: 'Thresholds',
            description:
              'Major and Severe thresholds from armor determine HP loss per hit. Thresholds increase with level.',
          },
          {
            label: 'Vulnerable',
            description:
              'All Stress slots filled. Attack rolls against you have advantage until you clear at least 1 Stress.',
            tone: 'warning',
          },
        ],
        relatedSections: [
          {
            pageId: 'character-creation',
            sectionId: 'vitals',
            label: 'Vitals: Evasion, HP, Stress',
          },
          {
            pageId: 'combat',
            sectionId: 'armor-thresholds',
            label: 'Armor & Thresholds',
          },
          { pageId: 'combat', sectionId: 'death', label: 'Death & Last Moves' },
        ],
      },
    ],
  },
  combat: {
    id: 'combat',
    title: 'Combat & Consequences',
    iconKey: 'combat',
    description:
      'Combat is narrative and fluid — the spotlight passes through bold actions, not rigid rounds.',
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
    quickFacts: [
      {
        label: 'Initiative',
        value: 'None',
        tooltip:
          'Combat follows the spotlight — whoever acts next in the fiction holds the focus. No turn order.',
      },
      {
        label: 'Damage',
        value: 'Threshold-based',
        tooltip: 'Damage marks 1–3 HP based on Major and Severe thresholds.',
      },
      {
        label: 'Adversary Rolls',
        value: 'd20',
        tooltip:
          'Adversaries roll a d20 (not 2d12) for their attacks and moves.',
      },
    ],
    sections: [
      {
        id: 'narrative-combat',
        title: 'Narrative Combat Flow',
        iconKey: 'scenes',
        summary:
          'Combat works exactly like any other scene — the GM describes the situation, players declare moves, and rolls resolve uncertain outcomes. There are no rounds, no fixed number of actions per turn, and no rigid initiative order.',
        bullets: [
          "The spotlight shifts based on the fiction. When one character's action resolves, the table looks to whoever should logically act next.",
          'Players can set up combos and teamwork by passing the spotlight to each other, setting up advantages, and coordinating moves.',
          'GM moves often trigger on a roll with Fear, a failed action roll, or when players hand the GM a golden opportunity.',
          'The GM can spend Fear to spotlight adversaries out of sequence, interrupting the narrative flow to show the enemy acting.',
        ],
        details: [
          'Adversaries do not automatically get a turn — they act when the spotlight shifts to them, the GM spends Fear, or a feature triggers their action.',
          'Combat ends when the story goal is resolved, not only when every foe is defeated. Enemies may flee, surrender, or the objective may be achieved through clever play.',
          'Keep every character engaged: use narrative cues (environmental hazards, civilian NPCs, shifting terrain) so that even characters not directly fighting have meaningful choices.',
        ],
        mechanics: [
          'During a GM turn, the GM can spotlight one adversary for free. Spend 1 Fear to spotlight each additional adversary.',
          'Some adversaries have the Relentless trait, allowing them to be spotlighted multiple times per GM turn by spending additional Fear.',
        ],
      },
      {
        id: 'attacks',
        title: 'Attacks & Damage Rolls',
        iconKey: 'weapons',
        summary:
          "Attack rolls determine if you hit, using your weapon or spell against the target's Evasion (for PCs) or Difficulty (for adversaries).",
        bullets: [
          "PC Attack: Make an action roll (2d12 + relevant trait) against the adversary's Difficulty. If your total meets or beats their Difficulty, you hit.",
          "Adversary Attack: The adversary rolls a d20 + their Attack Modifier against the PC's Evasion. If the total meets or beats the PC's Evasion, the attack hits.",
          "On a hit, roll your weapon or spell damage dice and add modifiers. Then compare the total damage to the target's thresholds to determine HP loss.",
          'Critical success on an attack: add the maximum possible damage dice value, then roll damage and add the totals. Clear 1 Stress.',
        ],
        details: [
          'PC damage dice are based on your weapon or spell, scaled by Proficiency. At Proficiency 1, you roll 1dX. At Proficiency 2, you roll 2dX, and so on.',
          'Physical vs magic damage can matter for resistances, vulnerabilities, and certain features. Some adversaries are resistant or immune to one type.',
          'Some abilities allow you to modify attack rolls or damage after seeing the result. Read each feature carefully — they will specify when the modification happens.',
        ],
        mechanics: [
          "Attacks can target groups of enemies within Very Close range with a single roll. The same attack total is compared against each target's Difficulty.",
          'Some attacks (like those from the Blast trait) hit all targets in an area.',
        ],
        math: [
          'Damage roll = (Proficiency × weapon/spell dice) + modifiers. Crit damage = max possible dice + rolled dice + modifiers.',
        ],
      },
      {
        id: 'damage-proficiency',
        title: 'Damage, Proficiency, & Unarmed Attacks',
        iconKey: 'weapons',
        summary:
          'Proficiency is your combat skill rating. It starts at 1 and increases as you level up, multiplying your weapon damage dice.',
        bullets: [
          'Proficiency starts at 1 for all level 1 characters.',
          "At proficiency 1, you roll 1 of your weapon's damage die. At proficiency 2, you roll 2 dice. At proficiency 3, you roll 3 dice.",
          'Proficiency increases automatically at levels 2, 5, and 8.',
          'Unarmed attacks (no weapon) deal d4 physical damage, using your Proficiency for the number of dice.',
        ],
        details: [
          "Proficiency is not weapon-specific — it applies to any weapon you wield. You don't lose Proficiency when you swap gear.",
          "Spells and domain cards may also use Proficiency for damage, depending on the card's description.",
          'You can spend level-up points at higher tiers to further increase Proficiency beyond the automatic gains.',
        ],
      },
      {
        id: 'damage-types',
        title: 'Damage Types, Direct Damage, & Resistance',
        iconKey: 'conditions',
        summary:
          'Damage comes in two types (physical and magic), can bypass armor (direct damage), and can be mitigated by resistance or immunity.',
        bullets: [
          'Physical damage: mundane harm from weapons, claws, falling, fire, and other non-magical sources.',
          'Magic damage: harm from spells, enchanted weapons, and supernatural effects.',
          'Direct damage: damage that ignores Armor Slots. You cannot spend Armor Slots to reduce direct damage.',
          'Resistance: you take half the damage after all other calculations. Immunity: you take no damage from that source.',
        ],
        details: [
          'Apply resistance or immunity BEFORE spending armor slots. Halve the damage, then compare to thresholds and decide whether to spend armor slots.',
          'If damage includes both physical and magic components, resistance must cover both types to apply. If you resist only one type, the full damage is applied.',
          'Damage reduction from armor slots is applied AFTER resistance/immunity. Spend armor slots to reduce the remaining damage.',
        ],
        tags: [
          {
            label: 'Direct Damage',
            description:
              'Bypasses Armor Slots entirely. You cannot reduce direct damage by marking armor.',
            tone: 'warning',
          },
          {
            label: 'Resistance',
            description:
              'Halves incoming damage before thresholds and armor slots are applied.',
          },
          {
            label: 'Immunity',
            description:
              'Completely negates damage from a specific source or type.',
            tone: 'success',
          },
        ],
      },
      {
        id: 'armor-thresholds',
        title: 'Armor & Thresholds',
        iconKey: 'thresholds',
        summary:
          'Armor reduces incoming damage in two ways: it sets your Major and Severe damage thresholds, and it provides Armor Slots you can spend to reduce damage further.',
        bullets: [
          'Your armor sets your base Major and Severe thresholds. Add your level to both thresholds.',
          'When you take damage, compare the final damage number to your thresholds to determine how many HP to mark.',
          'Spend an Armor Slot (mark it on your sheet) to reduce incoming damage by one threshold category.',
          'Armor Slots are restored during rests. If all slots are marked, you cannot reduce damage further until you rest.',
        ],
        details: [
          'Example: You have Major 7 / Severe 12. Incoming damage is 13. 13 ≥ Severe, so you would mark 3 HP. Spend an Armor Slot to reduce it to the Major category — now mark 2 HP instead.',
          'If damage is reduced to 0 or less (e.g., by armor slots or resistance), you mark no HP.',
          'Direct damage cannot be reduced by Armor Slots. If an effect says it deals direct damage, mark HP based on thresholds without applying armor slots.',
          'Thresholds increase by your level, making higher-level characters significantly more survivable.',
        ],
        mechanics: [
          'Armor Slots are spent AFTER damage is determined and AFTER resistance/immunity is applied.',
          'Different armor types provide different base thresholds and Slot counts. Light armor offers fewer slots but no Agility penalty; heavy armor offers more slots and higher thresholds but may impose disadvantage on Agility rolls.',
        ],
        tags: [
          {
            label: 'Armor Slot',
            description:
              'Spend one slot to reduce incoming damage by one threshold step. Restored during rests.',
          },
          {
            label: 'Thresholds',
            description:
              'Major and Severe thresholds = base armor values + your level. Used to determine HP loss per hit.',
          },
        ],
        relatedSections: [
          {
            pageId: 'character-creation',
            sectionId: 'vitals',
            label: 'Vitals: Evasion, HP, Stress',
          },
          {
            pageId: 'core-mechanics',
            sectionId: 'stress-hp',
            label: 'Stress & Thresholds',
          },
          {
            pageId: 'downtime-advancement',
            sectionId: 'downtime',
            label: 'Downtime Moves',
          },
        ],
      },
      {
        id: 'conditions',
        title: 'Conditions & Vulnerable',
        iconKey: 'conditions',
        summary:
          'Conditions describe temporary states that change how a character acts or how others act against them. They are driven by the fiction and should align with the story.',
        bullets: [
          'Vulnerable: When all Stress slots are filled, you become Vulnerable. Attack rolls against you have advantage. This lasts until you clear at least 1 Stress.',
          'Hidden: When you cannot be seen by an enemy, attack rolls against you have disadvantage. You lose Hidden when you are revealed.',
          'Restrained: You cannot move until the condition is cleared. This may require a successful Strength or Finesse roll, or help from an ally.',
          'Other conditions (Poisoned, Burning, Charmed, Frightened, etc.) are applied by specific features and include their own rules for effect and removal.',
        ],
        details: [
          'Conditions should flow from the fiction, not a menu of options. If a character is set on fire, they are Burning — the GM and player describe what that means in the scene.',
          'Use conditions to spotlight interesting tradeoffs rather than to punish. A Restrained character might still cast spells, shout warnings, or manipulate objects within reach.',
          'Many conditions end when fictionally resolved — you put out the fire, break the chains, or the enemy who Charmed you is defeated.',
          'Some class features and domain cards interact with conditions, granting bonuses against conditioned targets or letting you apply conditions to enemies.',
        ],
        mechanics: [
          'Condition effects are typically: advantage/disadvantage on specific rolls, restricted movement, mandatory Stress marking, or inability to take certain actions.',
        ],
      },
      {
        id: 'range-targets',
        title: 'Range, Targets, & Groups',
        iconKey: 'distances',
        summary:
          'Ranges are narrative bands, not precise measurements. They describe relative positions and guide who can affect whom.',
        bullets: [
          "Melee: Within arm's reach. You can touch and physically strike the target.",
          'Very Close: Within a few paces. A group clustered within Very Close range of a point can be targeted with a single roll.',
          'Close: Within the same room or small battlefield area. You can move within Close range as part of your action.',
          'Far: Across the battlefield, down the hall, or on the other side of the chamber. Ranged attacks can typically reach this far.',
          'Very Far: At extreme distance — across a canyon, at the edge of sight. Only long-range weapons and abilities can reach this far.',
        ],
        details: [
          'Ranges are flexible descriptions, not grid squares. Use them to paint the scene: "The goblins are at Far range, scattered behind overturned tables. The leader is at Close range, advancing with a jagged blade."',
          'When multiple enemies cluster within Very Close range (a horde of skeletons, a group of bandits shoulder-to-shoulder), a single attack roll can target all of them.',
          'Cover, visibility, and elevation change the effective range and may impose disadvantage or increase Difficulty.',
        ],
        mechanics: [
          'Optional defined ranges map to a 1-inch grid: Melee = 1 square, Very Close = 3 squares, Close = 6 squares, Far = 12 squares, Very Far = 13+ squares.',
        ],
        tags: [
          {
            label: 'Range Bands',
            description:
              'Melee, Very Close, Close, Far, Very Far. Narrative distances that structure the battlefield.',
          },
          {
            label: 'Group Target',
            description:
              'When enemies are clustered within Very Close range of a point, one attack roll can target all of them.',
          },
        ],
      },
      {
        id: 'movement-cover',
        title: 'Movement, Cover, & Line of Sight',
        iconKey: 'navigation',
        summary:
          'Movement is freeform within reason. Crossing dangerous ground or moving under pressure may call for an Agility roll.',
        bullets: [
          'You can move within Close range as part of any action without a roll.',
          'Moving farther (Close to Far in one action, or through hazardous terrain) typically requires an Agility roll.',
          'Cover can impose disadvantage on attack rolls against you. Light cover (crates, pillars) gives disadvantage; heavy cover (stone walls, fortifications) may make you untargetable by certain attacks.',
          'Line of sight is required for many spells and abilities. If you cannot see your target, you cannot target them unless a feature says otherwise.',
        ],
        details: [
          'Darkness, fog, smoke, and other visibility obstacles can increase the Difficulty of attacks or impose disadvantage.',
          'Movement in combat is not measured in feet or squares by default. Describe where you want to go and the GM tells you if a roll is needed.',
          'Some class features and domain cards grant special movement — flight, teleportation, burrowing, or supernatural speed.',
        ],
        tags: [
          {
            label: 'Cover',
            description:
              'Imposes disadvantage on attack rolls against you. Heavy cover may block attacks entirely.',
          },
          {
            label: 'Line of Sight',
            description:
              'Required to target many spells and abilities. Obscured by darkness, fog, walls, and obstacles.',
          },
        ],
      },
      {
        id: 'death',
        title: 'Death & Last Moves',
        iconKey: 'death',
        summary:
          "When your last Hit Point is marked, you don't simply fall unconscious — you make a death move, giving you narrative agency in your character's final moment.",
        bullets: [
          'The moment your last HP is marked, you must immediately make one of three death moves.',
          'Blaze of Glory: You accomplish something extraordinary, then die. Your next action roll automatically succeeds with Hope (treat as a critical success), but you perish after.',
          'Avoid Death: You survive this time, but at a cost. Gain a Scar (permanently cross out one Hope slot) and stabilize at 1 HP.',
          'Risk It All: Make a death roll. GM secretly rolls a d6. You guess the result. If you guess right, you survive and stabilize at 1 HP. If wrong, you die permanently.',
        ],
        details: [
          "The GM should telegraph lethal danger before it arrives. Players should never feel death came out of nowhere — describe the wound, the overwhelming odds, the character's weakening state.",
          'Fictional logic can override mechanics: if a character falls into a volcano or is consumed by a god, death may be unavoidable regardless of death moves.',
          'A Scar permanently crosses out one of your Hope slots, reducing your maximum Hope. If you ever cross out your last Hope slot, it is time to retire the character — they have given everything they have.',
          'Death moves apply only to PCs. Adversaries are defeated when the GM decides, usually when their HP reaches 0 or the story goal is accomplished.',
        ],
        mechanics: [
          'A death move triggers the instant your last HP is marked — there is no "dying" state or death saving throws.',
        ],
        cautions: [
          'Death moves are not a guarantee of survival. Avoid Death costs a permanent Scar. Risk It All has a 5-in-6 chance of permanent death.',
          'The GM should never force a death move without narrative buildup. Lethal consequences should be clearly communicated.',
        ],
        tags: [
          {
            label: 'Death Move',
            description:
              'Blaze of Glory (auto-success then die), Avoid Death (survive with a Scar), or Risk It All (guess a d6 — wrong guess = death).',
          },
          {
            label: 'Scar',
            description:
              'Permanently cross out one Hope slot. Reduces your maximum Hope. Too many Scars means retirement.',
            tone: 'warning',
          },
        ],
        relatedSections: [
          {
            pageId: 'core-mechanics',
            sectionId: 'stress-hp',
            label: 'Stress & Thresholds',
          },
          {
            pageId: 'core-mechanics',
            sectionId: 'duality',
            label: 'Duality Dice: Hope & Fear',
          },
        ],
      },
    ],
  },
  'downtime-advancement': {
    id: 'downtime-advancement',
    title: 'Downtime & Advancement',
    iconKey: 'camping',
    description:
      'Recover between scenes, clear stress, and grow your character over time.',
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    sections: [
      {
        id: 'downtime',
        title: 'Downtime Moves',
        iconKey: 'longRest',
        summary:
          'Between action scenes, the party takes rests to recover and pursue goals. Each rest grants two downtime moves.',
        bullets: [
          'Short Rest (~1 hour): move domain cards freely, then pick twice from Tend to Wounds, Clear Stress, Repair Armor, or Prepare.',
          'Long Rest (camp/sleep): pick twice from Tend to All Wounds, Clear All Stress, Repair All Armor, Prepare, or Work on a Project.',
          'Short rest recovery uses 1d4 + Tier (HP, Stress, or Armor Slots). Long rest clears all HP, all Stress, or all Armor Slots per pick.',
          'A party can take up to three short rests before their next rest must be a long rest.',
          'Interrupted short rests grant no benefit. An interrupted long rest only grants short rest benefits.',
        ],
        details: [
          'Each rest grants two downtime moves. You can pick the same move twice.',
          'Work on a Project (long rest only): with GM approval, pursue a long-term goal. Assign a progress countdown the first time; each use auto-advances or requires an action roll (GM choice).',
          'Prepare: gain 1 Hope, or 2 Hope each if preparing with party members.',
          'Class, domain card, ancestry, and campaign frame features may grant additional downtime moves.',
          'Narrative actions during rests can shift relationships and reveal hooks without spending a downtime pick.',
          'The GM gains 1d4 Fear on a short rest, and 1d4 + number of PCs Fear on a long rest (and may advance a long-term countdown).',
        ],
        mechanics: [
          'Short rest: Tend to Wounds / Clear Stress / Repair Armor clear 1d4+Tier. Prepare grants Hope.',
          'Long rest: full clears on HP, Stress, or Armor Slots; Work on a Project advances a progress countdown.',
        ],
        tags: [
          {
            label: 'Short Rest',
            description:
              'Up to three between long rests. Two picks: Tend to Wounds, Clear Stress, Repair Armor, Prepare.',
          },
          {
            label: 'Long Rest',
            description:
              'Two picks: full recovery moves, Prepare, or Work on a Project (countdown progress).',
          },
          {
            label: 'Work on a Project',
            description:
              'Long rest only. GM assigns a progress countdown; each use advances it automatically or via action roll.',
          },
        ],
      },
      {
        id: 'leveling',
        title: 'Leveling Up',
        iconKey: 'levelUp',
        summary:
          'When the story calls for growth and the party has overcome significant challenges, the GM awards a level. Each level grants 2 level-up points to spend on improvements.',
        bullets: [
          'Spend 2 level-up points per level. Options are organized by tier: Tier 1 (level 1), Tier 2 (levels 2–4), Tier 3 (levels 5–7), Tier 4 (levels 8–10).',
          'Common options: increase two unmarked traits by +1 (cost 1, up to 3 times), gain HP or Stress slots (cost 1, up to 2 times each), increase Evasion by +1 (cost 1), choose a domain card (cost 1).',
          'Automatic benefits at levels 2, 5, and 8: gain a new Experience at +2, increase Proficiency by +1. At levels 5 and 8, also clear all marks on traits.',
          'Tier 3 and 4 unlock advanced options: increase Proficiency further (cost 2), take an upgraded subclass card (cost 2), or multiclass (cost 2).',
        ],
        details: [
          'Experience gained automatically at levels 2, 5, and 8 starts at +2 and can be upgraded further with level-up points.',
          'Multiclassing lets you add a second class to your character. It costs 2 level-up points and crosses out one upgraded subclass option and the other multiclass option for that tier.',
          'Domain cards chosen at level-up must be of your current level or lower, from a domain you have access to.',
          'Hit Point and Stress slot increases are permanent. Each can be selected at most twice per tier.',
        ],
        mechanics: [
          'Rally Die (for Bards): d6 at levels 1–4, increases to d8 at level 5+.',
          'Thresholds increase automatically with each level gained (Major and Severe thresholds add your level).',
        ],
      },
      {
        id: 'equipment-gold',
        title: 'Equipment & Gold',
        iconKey: 'gold',
        summary:
          'Gold is handled narratively with abstract steps rather than counting individual coins. Equipment tiers scale with your level for greater impact.',
        bullets: [
          'Gold is tracked in handfuls, bags, and chests. 10 handfuls = 1 bag. 10 bags = 1 chest.',
          'Optional granularity: 10 coins = 1 handful (adds a finer step for detailed tracking).',
          'When you accumulate 10 of any step, convert them to 1 of the next step and clear the lower step.',
          'Equipment tiers (1–4) provide stronger weapons, better armor, and more powerful items for higher-level characters.',
        ],
        details: [
          'Loot is often a story reward, not purely a power increase. Gold can fund narrative goals: buying a ship, bribing officials, funding a rebellion.',
          "The GM tailors loot to the party's goals and the fiction. A treasure hoard might contain gold, a unique weapon, a domain card, or a story-critical artifact.",
          'Trade and crafting can be handled as downtime scenes or quick narrative beats.',
          'Weapons and armor of higher tiers add more damage dice, better features, or stronger thresholds.',
        ],
        mechanics: [
          'Tiered gear adds higher damage or stronger features. Higher tier armor provides better base thresholds.',
        ],
        tags: [
          {
            label: 'Gold Steps',
            description:
              '10 handfuls = 1 bag. 10 bags = 1 chest. Optional: 10 coins = 1 handful.',
          },
        ],
      },
      {
        id: 'optional',
        title: 'Optional Rules',
        iconKey: 'crafting',
        summary:
          'The table can adopt optional rules to adjust the tone, pacing, and tactical depth of the game. All optional rules should be agreed upon during session zero.',
        bullets: [
          'Massive Damage: When damage equals or exceeds twice your Severe threshold, mark 4 HP instead of 3. Makes combat deadlier.',
          'Spotlight Trackers: Add a loose turn structure by tracking who has and hasn\'t acted in each narrative "round." Useful for tables that want more tactical clarity.',
          'Defined Ranges: Map narrative range bands to a 1-inch grid. Melee = 1 square, Very Close = 3, Close = 6, Far = 12, Very Far = 13+. For groups that prefer minis and maps.',
          'Gold Coins: Add a coin step below handfuls. 10 coins = 1 handful. For campaigns where tracking smaller amounts matters.',
        ],
        details: [
          'If an optional rule adds friction or confusion, the table should feel free to drop it. Optional rules serve the fun, not the other way around.',
          'Massive damage makes Severe hits from powerful enemies even more threatening. Use with caution at lower levels.',
          'Defined ranges work best for groups accustomed to grid-based tactical combat from other RPGs.',
        ],
        mechanics: [
          'Massive Damage: Damage ≥ 2 × Severe threshold → mark 4 HP.',
          'Defined Ranges on a grid: Melee (1 sq), Very Close (3 sq), Close (6 sq), Far (12 sq), Very Far (13+ sq).',
        ],
        tips: [
          'Only use optional rules that genuinely improve the experience for your specific group. More rules do not equal more fun.',
        ],
        tags: [
          {
            label: 'Massive Damage',
            description:
              'Damage ≥ 2× Severe threshold marks 4 HP instead of 3. Increases combat lethality.',
            tone: 'warning',
          },
          {
            label: 'Defined Ranges',
            description:
              'Optional 1-inch grid mapping for narrative range bands. For tactical map play.',
          },
        ],
      },
    ],
  },
  'gm-guide': {
    id: 'gm-guide',
    title: 'GM Guide',
    iconKey: 'navigation',
    description:
      'Principles and practices for running cinematic, player-driven adventures.',
    gradient: 'from-sky-500 via-cyan-500 to-emerald-500',
    sections: [
      {
        id: 'gm-principles',
        title: 'GM Principles',
        iconKey: 'domainCards',
        summary:
          'These guiding truths shape every ruling, every scene, and every session you run.',
        bullets: [
          "Begin and end with the fiction. Describe the world in vivid, sensory terms and let the mechanics follow naturally from what's happening in the story.",
          'Collaborate and ask questions. The players are co-authors. Ask them "What does your character notice?", "What do you see that reminds you of home?", and use their answers as truth.',
          "Make every roll meaningful. Don't call for a roll unless the outcome is uncertain and the stakes matter. If failure wouldn't be interesting, skip the roll.",
          "Play to find out what happens. Don't script outcomes in advance. Prepare situations, not plots. Let the dice and player choices drive the story in unexpected directions.",
        ],
        details: [
          'Rulings over rules: when a rule and the fiction clash, the fiction wins. Use the mechanics as tools to support the story, not constraints that limit it.',
          'Hold on gently — be ready to adjust your plans and the world as you learn what excites your players and what falls flat.',
          'Fill the world with life: memorable NPCs, vibrant locations, dangers that feel real, and moments of beauty, humor, and wonder.',
        ],
        mechanics: [
          'Call for rolls to resolve uncertainty, not to gate obvious information. If a character would reasonably know something, just tell them.',
        ],
      },
      {
        id: 'best-practices',
        title: 'Best Practices',
        iconKey: 'features',
        summary:
          'Practical techniques that keep the game moving, the stakes clear, and everyone engaged.',
        bullets: [
          'Keep the story moving forward (fail forward). A failed roll doesn\'t mean "nothing happens" — it means the situation changes, often for the worse.',
          'Cut to the action when momentum lags. If the party spends too long planning, have the world interrupt them.',
          "Tell players what their characters would know. Don't hide essential information behind rolls.",
          'Ground every NPC in a clear motive. What do they want? What are they afraid of? NPCs with motives act consistently and are easier to improvise.',
          'Bring mechanics to life with strong narrative framing. "You take 5 damage" is boring. "The ogre\'s club slams into your ribs — you feel something crack. Mark 2 HP." is vivid.',
        ],
        details: [
          "Reframe ideas instead of rejecting them. When a player suggests something that doesn't quite fit, offer a version that does: \"You can't fly, but there's a crumbling balcony you could leap from.\"",
          'Use moments (zooming in on a single critical action) and montages (zooming out to cover hours or days of activity) to control pacing.',
          'End sessions on a strong note — a cliffhanger, a revelation, a hard choice, or a moment of triumph.',
        ],
        mechanics: [
          'Use Fear to escalate tension when things are quiet, then let the PCs recover momentum through their successes.',
        ],
      },
      {
        id: 'making-moves',
        title: 'Making GM Moves',
        iconKey: 'hazards',
        summary:
          'GM moves are the narrative tools you use to respond to the dice and keep the story in motion. They range from soft warnings to hard, scene-changing consequences.',
        bullets: [
          'Make a GM move when: a player rolls with Fear, a player fails an action roll, the players give you a golden opportunity, or the players look to you for what happens next.',
          "Soft moves warn and set up tension: Show How the World Reacts, Ask a Question and Build on the Answer, Make an NPC Act According to Their Motive, Lean on a Character's Goals.",
          "Medium moves introduce clear challenges: Signal an Off-Screen Threat, Reveal an Unwelcome Truth, Force the Group to Split, Make a PC Mark Stress, Make a Move the Characters Don't See.",
          "Hard moves change the scene immediately: Show Collateral Damage, Clear a Temporary Condition, Shift the Environment, Spotlight an Adversary, Capture Someone Important, Use a PC's Backstory Against Them, Take Away an Opportunity Permanently.",
        ],
        details: [
          'Success with Fear ("Yes, but..."): the PC succeeds, but you introduce a complication. The success stands — don\'t negate it.',
          'Failure with Hope ("No, but..."): the PC fails, but you introduce a minor complication rather than a catastrophe. They don\'t get what they want, but they aren\'t helpless.',
          'Failure with Fear ("No, and..."): the PC fails and you introduce a major complication. Things get significantly worse.',
          'Critical Success ("Yes, and more!"): the PC succeeds spectacularly. Let the player describe their success, then add an extra benefit.',
        ],
        tags: [
          {
            label: 'GM Move',
            description:
              'A narrative tool used by the GM to change the scene, introduce complications, or spotlight threats.',
          },
          {
            label: 'Soft Move',
            description:
              'Warns, sets up tension, or offers opportunities. Gives players a chance to react.',
          },
          {
            label: 'Hard Move',
            description:
              'Changes the scene immediately with consequences that happen without allowing PCs to intercede.',
          },
        ],
      },
      {
        id: 'pitfalls',
        title: 'Pitfalls to Avoid',
        iconKey: 'hazards',
        summary:
          'Common friction points new GMs encounter and how to steer clear of them.',
        bullets: [
          "Avoid undermining the heroes. The PCs are competent adventurers — don't make them look foolish or powerless.",
          "Don't force one solution. Present problems and invite creative approaches. If the players find a clever way around your encounter, celebrate it.",
          'Prevent scene drag by reframing or cutting ahead. If the energy drops, make something happen — an explosion, an arrival, a revelation.',
          "Don't overplan. Prepare flexible situations with clear stakes, not scripts with predetermined outcomes.",
        ],
        details: [
          "Don't hoard Fear. A full Fear pool means you're missing opportunities to escalate tension and complicate scenes. Spend Fear freely.",
          'Be transparent about when a roll is or isn\'t required. Say "This is too easy — no roll needed" or "This is beyond anyone\'s ability right now."',
          "Communicate openly. If a ruling didn't feel right, talk about it after the session. The rules are a toolkit, not a straitjacket.",
        ],
        cautions: [
          'Hoarding Fear can stall dramatic tension and make encounters feel flat. Spend Fear to keep scenes dynamic and dangerous.',
          'Overplanning leads to railroading. Prepare NPCs with motives, locations with features, and situations with stakes — not a sequence of events the players must follow.',
        ],
      },
      {
        id: 'fear-economy',
        title: 'Fear Economy & GM Moves',
        iconKey: 'environments',
        summary:
          "Fear is the GM's resource pool. You spend it to spotlight adversaries, trigger Fear Features, add Experience to rolls, and power scene-defining moves.",
        bullets: [
          'Start each session with Fear equal to the number of PCs at the table.',
          'Gain 1 Fear whenever a player rolls with Fear on an action roll.',
          'Gain Fear during rests: 1d4 for a short rest, 1d4 + number of PCs for a long rest.',
          "Spend Fear to: spotlight an additional adversary (1 Fear each), add an adversary's Experience to a roll (1 Fear), or trigger a Fear Feature on an adversary or environment.",
        ],
        details: [
          "Fear carries between sessions and caps at 12. Don't let Fear sit at 12 — spend it!",
          'Spending Fear can justify powerful "Fear moves" — scene-defining events like reinforcements arriving, the environment shifting dangerously, or an adversary unleashing a devastating ability.',
          'Fear is a pacing tool. In quiet scenes, spend Fear sparingly to build tension. In climactic scenes, spend Fear aggressively to match the intensity.',
        ],
        mechanics: [
          'Adversary Fear Features are labeled in their stat block. They always cost Fear to activate and are typically more powerful than standard features.',
          'Environment Fear Features work the same way — spend Fear to trigger a scene-defining environmental effect.',
        ],
        tags: [
          {
            label: 'Fear Pool',
            description:
              'GM resource. Starts at number of PCs. Gain on Fear rolls and during rests. Caps at 12.',
            tone: 'warning',
          },
          {
            label: 'Fear Feature',
            description:
              'Powerful adversary or environment ability that costs Fear to activate. Scene-defining in impact.',
            tone: 'warning',
          },
        ],
        relatedSections: [
          {
            pageId: 'core-mechanics',
            sectionId: 'duality',
            label: 'Duality Dice: Hope & Fear',
          },
          {
            pageId: 'adversaries-environments',
            sectionId: 'fear-features',
            label: 'Fear Features',
          },
          {
            pageId: 'downtime-advancement',
            sectionId: 'downtime',
            label: 'Downtime Moves',
          },
        ],
      },
      {
        id: 'setting-difficulty',
        title: 'Setting Difficulty',
        iconKey: 'scaling',
        summary:
          'The Difficulty target number sets how hard an action is. Use the ladder from 5 (Very Easy) to 30 (Nearly Impossible), adjusting for the fiction and the specific trait being used.',
        bullets: [
          '5 (Very Easy): Almost automatic success for any adventurer — lifting a chair, sprinting across an open field, recalling common facts.',
          "10 (Easy): Most characters succeed without trouble — lifting a small chest, winning a stranger's trust, driving a cart.",
          '15 (Average): Fair challenge requiring some skill — breaking a wooden door, disabling a standard trap, hearing someone walking in the woods.',
          '20 (Hard): Skilled characters or good rolls needed — breaking a stone wall, detecting an assassin, sprinting through an active battle.',
          '25 (Very Hard): Exceptional effort required — lifting a horse, turning an enemy against their ruler, sprinting through a pitched battle in rough terrain.',
          "30 (Nearly Impossible): Heroic feat for the most capable — breaking a god's grip, tricking a god, navigating a trickster god's maze.",
        ],
        details: [
          "Difficulty doesn't need to be a multiple of 5. Use any number that fits the fiction — 12, 17, 23 are all valid.",
          'You can tell players the Difficulty openly or keep it secret. Open Difficulty builds tension ("You need a 22 to pull this off..."); secret Difficulty emphasizes the character\'s perspective.',
          'Degrees of success: a result that barely meets Difficulty may reveal less than one that exceeds it by a wide margin.',
          'For adversary non-attack rolls, use their Difficulty from the stat block and add their relevant Experience by spending Fear.',
        ],
        examples: [
          'Agility 15: Run across a narrow beam.',
          'Strength 15: Break through a wooden door or subdue an average adult.',
          'Finesse 15: Disable a standard trap or ride a horse through rough terrain.',
          'Instinct 15: Hear someone walking in the woods fifty paces away.',
          "Presence 15: Talk your way into a noble's party or win a cautious stranger's trust.",
          'Knowledge 15: Break an average cipher in a coded message.',
          'Agility 20: Run across a narrow beam in heavy wind or jump 18 feet.',
          'Presence 25: Turn an enemy against their ruler or impress a full colosseum.',
          'Knowledge 30: Recall secret information about an obscure historical group.',
        ],
        tips: [
          'Match the trait to the action: Agility for speed and balance, Strength for power and lifting, Finesse for precision and stealth, Instinct for perception and intuition, Presence for social influence, Knowledge for memory and analysis.',
          'Let Experiences reduce the effective Difficulty when they apply. A character with the Courtier Experience should find social challenges easier.',
        ],
        tags: [
          {
            label: 'Difficulty Ladder',
            description:
              '5 (Very Easy) → 10 (Easy) → 15 (Average) → 20 (Hard) → 25 (Very Hard) → 30 (Nearly Impossible).',
          },
          {
            label: 'Trait Roll',
            description:
              'Choose the trait that fits the action: Agility, Strength, Finesse, Instinct, Presence, or Knowledge.',
          },
        ],
      },
      {
        id: 'countdowns',
        title: 'Countdowns',
        iconKey: 'hazards',
        summary:
          'Countdowns track impending events with visible or hidden timers. They build tension and create urgency.',
        bullets: [
          'Standard countdowns start at a number (usually 2–6) and tick down by 1 after each action roll.',
          'Dynamic countdowns tick down on certain roll outcomes — for example, ticking down only on rolls with Fear.',
          'When the countdown reaches 0, the event triggers: reinforcements arrive, the ritual completes, the ceiling collapses, the bomb detonates.',
          'Short countdowns (2–3) create immediate pressure. Longer countdowns (4–6) build slow, creeping dread.',
        ],
        details: [
          "Use countdowns for: hazards (a spreading fire, a flooding chamber), pursuits (guards closing in, a rival racing to the artifact), rituals (the cult's ceremony nearing completion), and projects (the party's own long-term goals).",
          'Display the countdown openly when the characters would be aware of the ticking clock. Keep it hidden if the threat is unknown.',
        ],
        tags: [
          {
            label: 'Countdown',
            description:
              'A die or token that ticks down each action roll (or specific triggers). At 0, the event fires.',
          },
        ],
      },
      {
        id: 'optional-gm',
        title: 'Optional GM Mechanics',
        iconKey: 'adversaryDesign',
        summary:
          'Use these optional rules when they add clarity, tension, or support a specific scene.',
        bullets: [
          "Fate Rolls: Roll a single d12 to decide uncertain off-screen outcomes. Low = bad, high = good. Doesn't generate Hope or Fear.",
          'Underwater Combat: Breathing countdowns (usually starting at 3+) tick down each action roll. Attacks and movement may have disadvantage.',
          'PC vs PC: Resolve with agreed terms and reaction rolls. The table should agree on stakes beforehand.',
          'Falling Damage: Very Close fall = 1d10+3. Close fall = 1d20+5. Far or greater fall = 1d100+15 or death.',
          'Collision Damage: 1d20+5 direct physical damage for major impacts (boulders, charging beasts, crashing vehicles).',
        ],
        details: [
          'Fate rolls are great for: "Is the bridge still standing?", "Did the messenger arrive in time?", "What mood is the tavern crowd in?"',
          'Breath countdowns underwater: start at 3 + relevant trait modifier (minimum 1). Tick down each action roll. At 0, mark 1 Stress per action roll.',
        ],
      },
      {
        id: 'session-zero',
        title: 'Session Zero & Safety',
        iconKey: 'adversaryDesign',
        summary:
          'Session zero is where you set expectations, align on tone, and establish trust among everyone at the table.',
        bullets: [
          'Introduce and agree on safety tools: lines (hard boundaries that will not appear), veils (topics that can exist but off-screen), the X-Card (tap to remove content without explanation), and open check-ins.',
          'Use CATS to structure the conversation: Concept (what is the campaign about?), Aim (what is the goal of play?), Tone (what is the feel?), Subject matter (what content is welcome or off-limits?).',
          'Invite players to co-author the world. Ask questions that let them define locations, NPCs, factions, and history.',
          'Align on the campaign frame, optional rules, and what "rulings over rules" means for your specific table.',
        ],
        details: [
          'Revisit boundaries if the campaign tone shifts or a player discovers a new sensitivity. Safety is ongoing, not just session zero.',
          'Use questions to give players narrative authority: "Who runs the thieves\' guild in this city?" "What\'s the one law in this town that outsiders always break?"',
          'Trust grows when you follow through on table promises — if you say a topic is off-limits, it stays off-limits.',
        ],
      },
    ],
  },
  'adversaries-environments': {
    id: 'adversaries-environments',
    title: 'Adversaries & Environments',
    iconKey: 'adversaries',
    description:
      'Stat blocks define enemies and hazards with roles, features, and tactics.',
    gradient: 'from-red-500 via-rose-500 to-amber-500',
    sections: [
      {
        id: 'stat-blocks',
        title: 'Stat Block Breakdown',
        iconKey: 'statBlocks',
        summary:
          'Every adversary stat block is a self-contained play kit. It gives you everything you need to run that adversary in a scene.',
        bullets: [
          "Name and Tier: The adversary's name and their tier (1–4), indicating the intended PC level range.",
          'Role: How the adversary behaves in combat — Bruiser, Horde, Leader, Minion, Ranged, Skulk, Social, Solo, Standard, or Support.',
          'Difficulty: The target number PCs must meet or beat when making action rolls against this adversary.',
          'HP and Stress: Same function as PC HP and Stress. Adversaries mark HP when damaged and Stress for abilities.',
          'Thresholds: Major/Severe thresholds protect adversaries just like PCs. Thresholds work identically for both.',
          'Attack: An attack line shows the Attack Modifier (added to d20 rolls), range, and damage dice.',
          "Experiences: Specialties that add to the adversary's Difficulty or rolls when relevant.",
          "Features: A list of actions, reactions, passives, and Fear Features that define the adversary's unique toolkit.",
        ],
        details: [
          'Adversaries use a d20 for their rolls, not 2d12. Attacks: d20 + Attack Modifier vs PC Evasion.',
          "Adversary Difficulty replaces Evasion. When PCs attack, they roll 2d12 + trait vs the adversary's Difficulty.",
          'Some adversaries have multiple attack lines or variable features. Read the full stat block before the encounter.',
          'Motives and Tactics provide quick roleplay guidance: "Burrow, drag away, feed" tells you how this creature fights and what it wants.',
        ],
        mechanics: [
          "Spend 1 Fear to add an adversary's Experience to their Difficulty (for one PC roll) or to their attack roll.",
          'Adversaries mark Stress to activate features just like PCs. If they must mark Stress with no slots left, they mark 1 HP.',
        ],
        tags: [
          {
            label: 'Difficulty',
            description:
              "Target number for PC rolls against this adversary. Equivalent to the adversary's Evasion.",
          },
          {
            label: 'Experience',
            description:
              "Spend 1 Fear to add an adversary's Experience bonus to their Difficulty or to one of their d20 rolls.",
          },
        ],
      },
      {
        id: 'roles',
        title: 'Adversary Roles',
        iconKey: 'roleplay',
        summary:
          'Roles describe how adversaries behave in combat and what kind of threat they pose. Mix roles to create dynamic, unpredictable encounters.',
        bullets: [
          'Bruiser: High HP and damage. Soaks hits and deals heavy blows. Put them in the frontline.',
          'Horde: Many weak foes that attack together. Their damage often increases when half their HP is marked.',
          'Leader: Buffs allies and controls the battlefield. Take out the leader first to weaken the rest.',
          'Minion: Weak enemies that act in groups. Often summoned by other adversaries.',
          'Ranged: Attacks from a distance. Keep them protected by melee allies.',
          'Skulk: Hides, ambushes, and strikes from stealth. Uses positioning and surprise.',
          'Social: Engages through conversation and manipulation. Can be as dangerous in dialogue as combat.',
          'Solo: Designed to face the entire party alone. Has powerful features and Relentless actions.',
          'Standard: Balanced adversary. Flexible and straightforward.',
          'Support: Heals and buffs allies. Prioritize taking them down to remove enemy sustain.',
        ],
        details: [
          'A single fight can include multiple roles: a Leader directing Bruisers from the back, with Skulks flanking and a Support healing.',
          'Solos have the Relentless trait, allowing them to be spotlighted multiple times per GM turn. Always pair Relentless with significant HP and powerful features.',
          'Social adversaries might never make an attack roll — their threat is information, manipulation, and political power.',
        ],
      },
      {
        id: 'adversary-rolls',
        title: 'Adversary Rolls',
        iconKey: 'statBlocks',
        summary:
          'Adversaries use a d20 for all their rolls. This makes their math distinct from PCs and faster for the GM to resolve.',
        bullets: [
          "Attack rolls: d20 + Attack Modifier against the target PC's Evasion. Meet or beat to hit.",
          "Spend 1 Fear to add an adversary's Experience to any d20 roll they make.",
          'Reaction rolls: d20 against a stated Difficulty when an adversary must resist an effect.',
          "Most adversary actions don't require a roll — they just happen as described in the feature.",
        ],
        details: [
          'Adversaries gain advantage by rolling an extra d20 and keeping the higher. Disadvantage: roll an extra d20 and keep the lower.',
          'Adversaries typically only roll when a feature calls for it. The GM narrates most adversary actions without dice.',
        ],
      },
      {
        id: 'features',
        title: 'Features: Actions, Reactions, Passives',
        iconKey: 'domainCards',
        summary:
          'Features are what make adversaries unique. They come in three types: actions (require the spotlight), reactions (trigger in response to events), and passives (always active).',
        bullets: [
          'Actions: Used when the adversary is in the spotlight. They cost nothing unless the feature specifies a cost (Stress, Fear, once-per-scene).',
          'Reactions: Trigger automatically when their condition is met. "When the adversary takes Severe damage...", "When a PC moves into Melee range...".',
          'Passives: Always active. "The adversary is resistant to physical damage", "Attacks deal direct damage", "Can be spotlighted twice per GM turn (Relentless)."',
        ],
        details: [
          'Some features require marking Stress to activate. This creates a resource management layer for major adversaries.',
          'Tokens: some adversaries place tokens on the battlefield or on PCs to track ongoing effects.',
          'The Relentless (X) passive lets an adversary be spotlighted X times per GM turn. Each spotlighting beyond the first still costs 1 Fear.',
        ],
        mechanics: [
          'Reactions trigger immediately when their condition is met. They do not cost Fear unless specifically stated.',
          'Passives apply automatically in all situations that match their criteria. No action or resource cost required.',
        ],
      },
      {
        id: 'fear-features',
        title: 'Fear Features',
        iconKey: 'encounterDesign',
        summary:
          "Fear Features are scene-defining abilities that cost Fear to activate. They represent an adversary's most powerful and memorable capabilities.",
        bullets: [
          'Fear Features are labeled in the stat block and always require spending Fear.',
          'They are typically more powerful than standard features — area attacks, summoning reinforcements, environmental changes, or devastating single-target effects.',
          'Use Fear Features at climactic moments to swing momentum and create memorable scenes.',
        ],
        details: [
          'Fear Features can be actions, reactions, or passives — the Fear cost is what distinguishes them.',
          "Don't use every Fear Feature in every encounter. Save them for moments when you want the scene to pivot dramatically.",
        ],
      },
      {
        id: 'battle-points',
        title: 'Battle Points',
        iconKey: 'scaling',
        summary:
          'Battle Points are a quick encounter-building tool. The formula (3 × number of PCs) + 2 gives you a budget you spend on adversaries.',
        bullets: [
          'Base budget: (3 × number of PCs) + 2 Battle Points.',
          'Spend points to add adversaries by role. Each role has a point cost based on its threat level.',
          'Adjust the budget up for harder encounters, down for easier ones.',
          'Summoned adversaries (created by features mid-fight) do not count against the budget.',
        ],
        details: [
          'Add extra points for lower-tier adversaries to balance the action economy against a larger party.',
          'Subtract points if you add bonus damage or other advantages that help the party.',
          'Avoid over-stacking Solos — they are designed to be the centerpiece of an encounter.',
          "Battle Points are a starting point, not a perfect balance formula. Adjust based on your table's skill, party composition, and the narrative context.",
        ],
        math: [
          'Battle Points = (3 × PC count) + 2. Adjust ±2 for desired difficulty.',
        ],
        tips: [
          "Summoned adversaries don't count against the Battle Point total — they're paid for by the feature that summons them.",
        ],
        tags: [
          {
            label: 'Battle Points',
            description:
              'Encounter building budget: (3 × number of PCs) + 2. Spend on adversaries by role and tier.',
          },
        ],
      },
      {
        id: 'environments',
        title: 'Environments',
        iconKey: 'environments',
        summary:
          'Environments give scenes mechanical teeth. They represent hazards, crowds, weather, terrain, and other elements that affect everyone in the scene.',
        bullets: [
          'Each environment has a tier, type (Exploration, Social, Traversal, or Event), Difficulty, and a list of impulses.',
          'Impulses are the environment\'s narrative drives — "Draw in the curious", "Overwhelm", "Split up the party." They guide how the environment behaves.',
          'Features work just like adversary features: actions, reactions, passives, and Fear Features.',
          "Environment Difficulty sets the baseline for rolls against the scene's hazards.",
        ],
        details: [
          'Environments can include background NPCs, weather effects, magical phenomena, and terrain features.',
          'Environment Fear Features can be spent to make a scene-defining shift — an avalanche, a crowd panic, a magical storm.',
          'Use environments to make every location feel alive and reactive, not just a backdrop for combat.',
        ],
        mechanics: [
          "Environment actions occur when the GM makes a move, or when a player's action triggers a reaction from the environment.",
        ],
        tags: [
          {
            label: 'Impulse',
            description:
              "The environment's narrative drive — what it wants to do in the scene. Guides GM decisions.",
          },
          {
            label: 'Fear Feature',
            description:
              'Environment effect paid with Fear. Scene-defining impact like an avalanche or magical surge.',
            tone: 'warning',
          },
        ],
      },
    ],
  },
  'campaign-frames': {
    id: 'campaign-frames',
    title: 'Campaign Frames',
    iconKey: 'worldbuilding',
    description:
      'Use frames to launch a campaign with shared tone, themes, and mechanics.',
    gradient: 'from-violet-500 via-fuchsia-500 to-pink-500',
    sections: [
      {
        id: 'what-is',
        title: 'What Is a Campaign Frame?',
        iconKey: 'lore',
        summary:
          'A campaign frame is a structured starter kit for a complete campaign arc. It provides a pitch, themes, tone, principles, and optional mechanics — everything the GM needs to kick off a campaign with a clear identity.',
        bullets: [
          'Each frame includes: a pitch (the campaign hook), tone and feel descriptors, themes to explore, touchstones for quick reference (books, films, games), character creation guidance, GM and player principles, and custom mechanics or distinctions.',
          'The frame sets expectations about what kinds of characters fit, what ancestries and communities are common, and what classes are recommended.',
          'An inciting incident kicks off the campaign arc — the event that forces the characters into action.',
        ],
        details: [
          "Frames provide guidance, not rigid constraints. Use what inspires you and modify or discard what doesn't fit your table.",
          "Share the frame's distinctions and special mechanics before character creation so players can build characters that engage with them.",
          'Example frames include: The Witherwild (a corrupted wildland threatens the people of Fanewick), and others covering different genres and tones.',
        ],
        tags: [
          {
            label: 'Inciting Incident',
            description:
              'The event that kicks off the campaign arc and forces the characters to act.',
          },
          {
            label: 'Touchstones',
            description:
              "Media references (books, films, games) that quickly communicate the frame's tone and feel.",
          },
        ],
      },
      {
        id: 'complexity',
        title: 'Complexity Rating',
        iconKey: 'settings',
        summary:
          'Every frame has a complexity rating that signals how much GM prep and rules overhead it requires.',
        bullets: [
          'Lower complexity frames stay close to core Daggerheart rules with minimal additional mechanics.',
          'Higher complexity frames may introduce custom rules, unique mechanics (like Corruption tracks or faction systems), and require more GM preparation.',
          "Choose a complexity that matches your comfort level, available prep time, and the group's appetite for additional rules.",
        ],
        details: [
          'Complexity ratings help you assess at a glance whether a frame is right for your group. A complexity 1 frame is pick-up-and-play; a complexity 3 frame rewards experienced GMs with rich mechanical depth.',
        ],
        tags: [
          {
            label: 'Complexity',
            description:
              "Rates the frame's prep load and rules overhead. Lower = closer to core rules; higher = more custom mechanics.",
          },
        ],
      },
      {
        id: 'using-frame',
        title: 'Using a Frame',
        iconKey: 'conditions',
        summary:
          'Launching a campaign with a frame follows a shared structure that aligns the table before play begins.',
        bullets: [
          "1. Pitch the campaign to your players. Share the frame's core concept, tone, and touchstones.",
          '2. Present the foundations: overview, themes, GM and player principles, and any custom mechanics.',
          "3. Guide character creation using the frame's ancestry, community, and class guidance.",
          '4. Build the campaign map together. Let players add locations, factions, and NPCs.',
          "5. Run session zero using the frame's questions to establish bonds, motivations, and boundaries.",
          '6. Launch with the inciting incident — the event that throws the characters into the story.',
        ],
        details: [
          'Use touchstones during the pitch to quickly align tone: "This campaign is like Princess Mononoke meets The Witcher."',
          'Inviting players to add to the map creates shared investment. Their contributions become hooks you can weave into the story.',
          'Some frames introduce optional mechanics like Corruption, Faction standing, or custom downtime moves — make sure players understand these before committing to the campaign.',
        ],
        tags: [
          {
            label: 'Touchstones',
            description:
              'Shared cultural references that communicate tone instantly. "Like Dark Souls but with hope."',
          },
        ],
      },
      {
        id: 'session-zero',
        title: 'Session Zero Questions',
        iconKey: 'communication',
        summary:
          'Each frame includes questions designed to sharpen themes, seed relationships, and set expectations before play begins.',
        bullets: [
          'Use frame-specific questions to build character bonds and shared motivations.',
          'Invite players to contribute setting details — who runs the city, what legends do people tell, what dangers do travelers fear?',
          'Confirm boundaries and the desired tone. Revisit these if the campaign shifts in unexpected directions.',
        ],
        details: [
          'Questions can be revisited as characters grow. A bond established in session zero may evolve dramatically over the course of a campaign.',
          'Player answers become campaign material. If a player says their character fears a specific legendary creature, that creature is now in your world.',
        ],
      },
    ],
  },
};
