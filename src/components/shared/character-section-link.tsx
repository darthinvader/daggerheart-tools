import { ChevronRight } from 'lucide-react';

import { useCharacterSectionNav } from '@/components/character-sheet/character-section-nav-context';
import type { CharacterSectionId } from '@/lib/character-sheet/sections';
import { cn } from '@/lib/utils';

interface CharacterSectionLinkProps {
  section: CharacterSectionId;
  zoneId?: string;
  label?: string;
  className?: string;
  variant?: 'inline' | 'footer';
}

export function CharacterSectionLink({
  section,
  zoneId,
  label = 'Edit in full section',
  className,
  variant = 'footer',
}: CharacterSectionLinkProps) {
  const { goToSection } = useCharacterSectionNav();

  return (
    <button
      type="button"
      onClick={() => goToSection(section, zoneId)}
      className={cn(
        variant === 'footer' && 'quick-section-edit-link',
        variant === 'inline' &&
          'text-primary inline-flex items-center gap-0.5 text-xs font-medium hover:underline',
        className
      )}
    >
      <span>{label}</span>
      <ChevronRight className="size-3.5 shrink-0" aria-hidden />
    </button>
  );
}
