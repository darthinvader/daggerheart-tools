import { AncestryDisplay } from '@/components/ancestry-selector';
import { CharacterHeroBanner } from '@/components/character-sheet/character-hero-banner';
import { CommunityDisplay } from '@/components/community-selector';
import { CustomFeaturesDisplay } from '@/components/custom-features/custom-features-display';
import { IdentityDisplay } from '@/components/identity-editor';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import type { TabProps } from '../demo-types';

function ProfileSidebar({ state }: Pick<TabProps, 'state'>) {
  const items = [
    state.identity.pronouns && {
      label: 'Pronouns',
      value: state.identity.pronouns,
    },
    state.identity.classStartingItem && {
      label: 'Starting item',
      value: state.identity.classStartingItem,
    },
    state.classSelection?.className && {
      label: 'Class',
      value: `${state.classSelection.className}${state.classSelection.subclassName ? ` · ${state.classSelection.subclassName}` : ''}`,
    },
  ].filter(Boolean) as { label: string; value: string }[];

  if (items.length === 0) return null;

  return (
    <aside className="character-profile-sidebar space-y-3">
      <h3 className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
        At a glance
      </h3>
      <dl className="space-y-2">
        {items.map(item => (
          <div key={item.label}>
            <dt className="text-muted-foreground text-[11px]">{item.label}</dt>
            <dd className="text-sm font-medium">{item.value}</dd>
          </div>
        ))}
      </dl>
      {(state.identity.connections?.length ?? 0) > 0 && (
        <div>
          <h4 className="text-muted-foreground mb-1.5 text-[11px] font-semibold tracking-wider uppercase">
            Connections
          </h4>
          <ul className="space-y-1.5">
            {state.identity.connections.slice(0, 3).map((c, i) => (
              <li key={i} className="text-xs leading-snug">
                <span className="text-muted-foreground">{c.prompt}</span>
                {c.answer && <p className="mt-0.5 font-medium">{c.answer}</p>}
              </li>
            ))}
          </ul>
          {state.identity.connections.length > 3 && (
            <Badge variant="secondary" className="mt-2 text-[10px]">
              +{state.identity.connections.length - 3} more
            </Badge>
          )}
        </div>
      )}
    </aside>
  );
}

export function IdentityTab({ state, handlers }: TabProps) {
  return (
    <div className="space-y-5 pt-3 sm:space-y-6 sm:pt-4">
      <div className="animate-fade-up">
        <CharacterHeroBanner state={state} variant="compact" />
      </div>

      <div className="animate-fade-up stagger-1 character-profile-layout">
        <ProfileSidebar state={state} />
        <div className="character-profile-main min-w-0 space-y-5">
          <IdentityDisplay
            identity={state.identity}
            onChange={handlers.setIdentity}
            classSelectionName={state.classSelection?.className}
            quickView={state.quickView}
          />

          <SheetSectionGuard
            section="customFeatures"
            preferences={state.quickView}
          >
            <CustomFeaturesDisplay
              features={state.customFeatures}
              onChange={handlers.setCustomFeatures}
            />
          </SheetSectionGuard>
        </div>
      </div>

      <div className="dagger-divider" />

      <div
        className={cn(
          'animate-fade-up stagger-2 grid gap-4 sm:gap-6 lg:grid-cols-2'
        )}
      >
        <AncestryDisplay
          selection={state.ancestry}
          onChange={handlers.setAncestry}
        />
        <CommunityDisplay
          selection={state.community}
          onChange={handlers.setCommunity}
        />
      </div>
    </div>
  );
}
