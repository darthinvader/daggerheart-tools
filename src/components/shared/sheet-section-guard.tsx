import type { ReactNode } from 'react';

import {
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
