import type { ReactNode } from 'react';

import {
  type IdentityFieldPreferences,
  isIdentityFieldEnabled,
  isSheetSectionEnabled,
  type QuickViewPreferences,
  type SheetSectionPreferences,
} from '@/lib/schemas/quick-view';

interface SheetSectionGuardProps {
  section: keyof SheetSectionPreferences;
  preferences?: QuickViewPreferences | null;
  children: ReactNode;
}

export function SheetSectionGuard({
  section,
  preferences,
  children,
}: SheetSectionGuardProps) {
  if (!isSheetSectionEnabled(preferences, section)) return null;
  return children;
}

interface IdentityFieldGuardProps {
  field: keyof IdentityFieldPreferences;
  preferences?: QuickViewPreferences | null;
  children: ReactNode;
}

export function IdentityFieldGuard({
  field,
  preferences,
  children,
}: IdentityFieldGuardProps) {
  if (!isIdentityFieldEnabled(preferences, field)) return null;
  return children;
}
