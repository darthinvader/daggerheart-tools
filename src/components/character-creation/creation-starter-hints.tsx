import type { ReactNode } from 'react';

import { RefTerm } from '@/components/references/browser/reference-inline-term';

import { CREATION_GLOSSARY as G } from './creation-glossary';
import type { CreationSectionId } from './creation-validation';

/**
 * Starter-mode hint box copy with hoverable glossary terms (RefTerm).
 * `SECTION_HINTS` stays the plain-string version used for blocking errors;
 * this is the rich variant rendered in the guidance callout.
 */
export const STARTER_HINTS: Record<CreationSectionId, ReactNode> = {
  class: (
    <>
      Pick a <RefTerm hint={G.class}>class</RefTerm>, then choose one of its{' '}
      <RefTerm hint={G.subclass}>subclasses</RefTerm> — both are required.
      Clicking a class on the left shows its details and subclasses on the
      right.
    </>
  ),
  companion: (
    <>
      Name your <RefTerm hint={G.companion}>companion</RefTerm>, choose their
      type, two <RefTerm hint={G.experience}>experiences</RefTerm>, and a
      standard attack.
    </>
  ),
  ancestry: (
    <>
      Choose a standard <RefTerm hint={G.ancestry}>ancestry</RefTerm>, or open
      the Mixed tab to build a{' '}
      <RefTerm hint={G.mixedAncestry}>mixed heritage</RefTerm> from two
      ancestries. Click one on the left to read its features on the right.
    </>
  ),
  community: (
    <>
      Pick the <RefTerm hint={G.community}>community</RefTerm> that shaped how
      your hero grew up. Click one on the left to read its feature on the right.
    </>
  ),
  traits: (
    <>
      Assign +2, +1, +1, +0, +0, and −1 across your six{' '}
      <RefTerm hint={G.traits}>traits</RefTerm> — these modifiers feed your
      rolls in Stats and Combat.
    </>
  ),
  identity: (
    <>Optional — add a name and story now, or skip and fill this in later.</>
  ),
  experiences: (
    <>
      Add exactly two <RefTerm hint={G.experience}>experiences</RefTerm> from
      your hero&rsquo;s backstory. Each starts at +2.
    </>
  ),
  equipment: (
    <>
      Equip <RefTerm hint={G.tier}>tier</RefTerm> 1{' '}
      <RefTerm hint={G.primaryWeapon}>weapons</RefTerm> and{' '}
      <RefTerm hint={G.armor}>armor</RefTerm>. One-handed primaries also need a{' '}
      <RefTerm hint={G.secondaryWeapon}>secondary weapon</RefTerm>. You start
      with <RefTerm hint={G.gold}>one handful of gold</RefTerm>.
    </>
  ),
  domains: (
    <>
      Pick two level 1 <RefTerm hint={G.domainCard}>domain cards</RefTerm> — one
      from each of your class&rsquo;s{' '}
      <RefTerm hint={G.domains}>domains</RefTerm>. They sit in your{' '}
      <RefTerm hint={G.loadout}>loadout</RefTerm> or{' '}
      <RefTerm hint={G.vault}>vault</RefTerm> and appear in Combat.
    </>
  ),
};
