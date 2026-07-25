/**
 * Create New Homebrew Content
 *
 * Page for creating new homebrew content with type selection.
 */
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Beaker, Plus, Split } from 'lucide-react';

import { GmBackLink, GmPageHeader } from '@/components/gm/gm-page-shell';
import { GmEmptyState } from '@/components/gm/gm-surface';
import { HomebrewEditorPanel } from '@/components/homebrew';
import {
  CONTENT_TYPE_CONFIG,
  CONTENT_TYPES,
} from '@/components/homebrew/homebrew-list-config';
import { useAuth } from '@/components/providers';
import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import { Button } from '@/components/ui/button';
import type {
  HomebrewContent,
  HomebrewContentType,
} from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import { HOMEBREW_PAGE_SHELL } from './-page-shell';
import { useCreateHomebrewState } from './-use-create-homebrew-state';

export const Route = createFileRoute('/homebrew/new')({
  component: CreateHomebrew,
  validateSearch: (search: Record<string, unknown>) => {
    return {
      forkFrom:
        typeof search.forkFrom === 'string' ? search.forkFrom : undefined,
    };
  },
});

/** One-line "what this type is for" blurb, distilled from the Homebrew Kit. */
const TYPE_BLURB: Record<HomebrewContentType, string> = {
  adversary: 'GM opposition with difficulty, thresholds, and features',
  environment: 'Scene backdrops with impulses and GM-move features',
  class: 'Two domains, a Hope feature, and signature class features',
  subclass: 'Foundation, specialization, and mastery tiers for one class',
  ancestry: 'Physical traits — what the ancestry is and what it does',
  community: 'A passive cultural feature rooted in upbringing',
  domain_card: 'A leveled ability, spell, or grimoire for a domain',
  equipment: 'Tiered weapons and armor trading damage, traits, and burden',
  item: 'Loot or a consumable with one clear moment of power',
};

function SplitSourceBanner({
  source,
  onStartFromScratch,
}: {
  source: HomebrewContent;
  onStartFromScratch: () => void;
}) {
  const config = CONTENT_TYPE_CONFIG[source.contentType];
  const Icon = config.icon;
  return (
    <div className="gm-surface-card mt-3 flex items-center gap-2 rounded-lg px-3 py-2">
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-md',
          config.iconSquare
        )}
      >
        <Icon className="size-3.5" aria-hidden />
      </span>
      <p className="min-w-0 flex-1 truncate text-sm">
        <span className="text-muted-foreground">Splitting from</span>{' '}
        <span className="font-medium">{source.name}</span>
      </p>
      <MetaBadge compact className={config.chip}>
        {config.singularLabel}
      </MetaBadge>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 shrink-0 text-xs"
        onClick={onStartFromScratch}
      >
        Start from scratch instead
      </Button>
    </div>
  );
}

function CreateHomebrew() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { forkFrom } = Route.useSearch();

  const {
    forkSource,
    isForkSourceLoading,
    selectedType,
    isEditorOpen,
    forkInitialData,
    isPending,
    handleTypeSelect,
    handleFormSubmit,
    handleEditorBack,
  } = useCreateHomebrewState({
    forkFrom,
    user,
    onNavigateAfterCreate: () => navigate({ to: '/homebrew' }),
    onNavigateAfterForkClose: () =>
      navigate({ to: '/homebrew', search: { tab: 'community' } }),
  });

  if (!user) {
    return (
      <div className={HOMEBREW_PAGE_SHELL}>
        <div className="mx-auto mt-10 max-w-md">
          <GmEmptyState
            icon={Beaker}
            title="Sign In Required"
            description="Please sign in to create homebrew content."
            action={
              <Button
                size="sm"
                className="h-8"
                onClick={() => navigate({ to: '/login' })}
              >
                Sign In
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  // Show loading state when fetching split source
  if (forkFrom && isForkSourceLoading) {
    return (
      <div
        className={cn(
          HOMEBREW_PAGE_SHELL,
          'flex h-96 items-center justify-center'
        )}
      >
        <div className="text-muted-foreground animate-pulse text-xs">
          Loading content to split...
        </div>
      </div>
    );
  }

  return (
    <div className={HOMEBREW_PAGE_SHELL}>
      <GmBackLink to="/homebrew" label="Back to Homebrew" />
      <GmPageHeader
        icon={forkSource ? Split : Plus}
        tone={forkSource ? 'emerald' : 'violet'}
        title={forkSource ? 'Split Homebrew' : 'Create Homebrew'}
        description={
          forkSource
            ? `Create your own version of "${forkSource.name}"`
            : 'Choose a content type to start creating'
        }
      />

      {isEditorOpen && selectedType ? (
        <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
          {forkSource && (
            <SplitSourceBanner
              source={forkSource}
              onStartFromScratch={() =>
                navigate({ to: '/homebrew/new', search: {} })
              }
            />
          )}
          <HomebrewEditorPanel
            contentType={selectedType}
            initialData={forkInitialData}
            onSubmit={handleFormSubmit}
            isSubmitting={isPending}
            onBack={handleEditorBack}
          />
        </div>
      ) : (
        <>
          {/* Content Type Grid */}
          <div className="mt-3 grid gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {CONTENT_TYPES.map(type => {
              const config = CONTENT_TYPE_CONFIG[type];
              const Icon = config.icon;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTypeSelect(type)}
                  className={cn(
                    'group border-border/60 bg-card hover:bg-muted/40 relative flex items-stretch gap-2 overflow-hidden rounded-lg border p-2.5 text-left transition-colors',
                    'focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none'
                  )}
                >
                  <span
                    className={cn(
                      'w-1 shrink-0 self-stretch rounded-full',
                      config.stripe
                    )}
                    aria-hidden
                  />
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-lg',
                      config.iconSquare
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">
                      {config.singularLabel}
                    </span>
                    <span className="text-muted-foreground mt-0.5 block text-xs leading-snug">
                      {TYPE_BLURB[type]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
