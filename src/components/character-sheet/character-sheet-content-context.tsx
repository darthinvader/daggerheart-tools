import { createContext, type ReactNode, useContext } from 'react';

import { cn } from '@/lib/utils';

export type SheetContentVariant = 'card' | 'flat';

const CharacterSheetContentContext = createContext<SheetContentVariant>('card');

export function CharacterSheetContentProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <CharacterSheetContentContext.Provider value="flat">
      {children}
    </CharacterSheetContentContext.Provider>
  );
}

export function useSheetContentVariant(): SheetContentVariant {
  return useContext(CharacterSheetContentContext);
}

export function getSheetShellClasses(
  variant: SheetContentVariant,
  className?: string
) {
  return {
    shell: cn(
      variant === 'flat'
        ? 'flex flex-col py-0 last:border-b-0'
        : 'bg-card hover:border-primary/20 flex flex-col rounded-xl border shadow-sm transition-colors',
      className
    ),
    header: cn(
      variant === 'flat'
        ? 'flex shrink-0 items-center justify-between gap-2 pb-3'
        : 'flex shrink-0 items-center justify-between border-b px-4 py-3 sm:px-6'
    ),
    body: cn(
      variant === 'flat'
        ? 'min-h-0 flex-1'
        : 'min-h-0 flex-1 overflow-y-auto p-4 sm:p-6'
    ),
    bodyPadded: cn(variant === 'flat' ? 'py-1' : 'p-4 sm:p-6'),
    title: cn(
      variant === 'flat'
        ? 'text-foreground/80 text-sm font-semibold tracking-wide'
        : 'text-lg font-semibold'
    ),
    inlinePanel: cn(
      variant === 'flat'
        ? 'border-border/40 border-b py-4 last:border-b-0'
        : 'bg-card rounded-lg border p-4'
    ),
    description: cn(
      variant === 'flat'
        ? 'text-muted-foreground shrink-0 pb-3 text-sm'
        : 'text-muted-foreground shrink-0 border-b px-4 py-2 text-sm sm:px-6'
    ),
  };
}

export function useSheetShellClasses(className?: string) {
  return getSheetShellClasses(useSheetContentVariant(), className);
}
