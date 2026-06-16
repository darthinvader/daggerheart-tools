import { lazy } from 'react';

export const AdversaryCard = lazy(() =>
  import('./roster-cards').then(m => ({ default: m.AdversaryCard }))
);

export const CharacterCard = lazy(() =>
  import('./roster-cards').then(m => ({ default: m.CharacterCard }))
);

export const EnvironmentCard = lazy(() =>
  import('./roster-cards').then(m => ({ default: m.EnvironmentCard }))
);
