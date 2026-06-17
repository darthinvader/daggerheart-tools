import {
  GraduationCap,
  HeartHandshake,
  Link2,
  MessageSquareQuote,
  Package,
  ScanFace,
  ScrollText,
  Sparkles,
  UserCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  useStudioDensity,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';
import { StatsHeritageReadShell } from '@/components/stats/stats-heritage-inline';
import { HeritagePickFrameProvider } from '@/components/stats/stats-heritage-pick-flow';
import type { IdentityFormValues } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';
import {
  getFilledBackgroundAnswers,
  normalizeIdentityFormValues,
} from '@/lib/utils/identity-background';
import type { IdentityTraitVisualKind } from '@/lib/utils/identity-trait-visuals';
import {
  APPEARANCE_TRAIT_META,
  APPEARANCE_TRAIT_ORDER,
  type AppearanceTraitKey,
} from './identity-trait-fields';
import { IdentityTraitTile } from './identity-trait-tile';

export {
  APPEARANCE_TRAIT_META,
  APPEARANCE_TRAIT_ORDER,
} from './identity-trait-fields';

import type { IdentityStudioSubsection } from './identity-studio-panel-shell';
import type { IdentityStudioCore } from './use-identity-studio-core';

export type { IdentityStudioSubsection };

export const IDENTITY_STUDIO_META: Record<
  IdentityStudioSubsection,
  { title: string; blurb: string; Icon: LucideIcon }
> = {
  profile: {
    title: 'Profile',
    blurb: 'Name, pronouns, portrait, and calling',
    Icon: UserCircle,
  },
  background: {
    title: 'Background',
    blurb: 'Story answers and class starting item',
    Icon: ScrollText,
  },
  connections: {
    title: 'Connections',
    blurb: 'Party bonds and relationships',
    Icon: Link2,
  },
};

export const IDENTITY_PANEL_EDIT_META: Record<
  IdentityStudioSubsection,
  { editTitle: string; editAriaLabel: string; editLabel: string }
> = {
  profile: {
    editTitle: 'Edit profile',
    editAriaLabel: 'Edit profile',
    editLabel: 'Edit profile',
  },
  background: {
    editTitle: 'Edit background',
    editAriaLabel: 'Edit background',
    editLabel: 'Edit background',
  },
  connections: {
    editTitle: 'Edit connections',
    editAriaLabel: 'Edit connections',
    editLabel: 'Edit connections',
  },
};

export function IdentityStudioHeader({
  subsection,
  minimal,
  flow,
  trailing,
}: {
  subsection: IdentityStudioSubsection;
  minimal?: boolean;
  flow?: boolean;
  trailing?: ReactNode;
}) {
  const meta = IDENTITY_STUDIO_META[subsection];
  const Icon = meta.Icon;

  return (
    <header
      className={cn(
        'identity-studio-header',
        minimal && 'identity-studio-header-min',
        flow && 'identity-studio-header-flow'
      )}
    >
      <div className="identity-studio-header-top">
        <span className="identity-studio-header-icon-wrap" aria-hidden>
          <Icon className="identity-studio-header-icon" />
        </span>
        <div className="identity-studio-header-copy">
          <h3 className="identity-studio-header-title text-balance">
            {meta.title}
          </h3>
          {!minimal ? (
            <p className="identity-studio-header-blurb text-pretty">
              {meta.blurb}
            </p>
          ) : null}
        </div>
        {trailing}
      </div>
    </header>
  );
}

export function IdentityStudioBody({
  subsection,
  surface,
  children,
  trailing,
}: {
  subsection: IdentityStudioSubsection;
  surface?: RestStudioSurface;
  children: ReactNode;
  trailing?: ReactNode;
}) {
  const layoutTier = useStudioPanelLayout(surface);
  const { compact, sliver } = useStudioDensity(layoutTier);

  return (
    <div className="identity-studio-body">
      <IdentityStudioHeader
        subsection={subsection}
        minimal={compact || sliver}
        flow={surface === 'flow'}
        trailing={trailing}
      />
      <div className="identity-studio-content">{children}</div>
    </div>
  );
}

/** Read summary or heritage pick frame — presentation only. */
export function IdentityReadEditSurface({
  core,
}: {
  core: IdentityStudioCore;
}) {
  if (core.editing) {
    return (
      <HeritagePickFrameProvider
        title={core.editMeta.editTitle}
        ariaLabel={core.editMeta.editAriaLabel}
        onClose={core.closeEdit}
      >
        {core.editContent}
      </HeritagePickFrameProvider>
    );
  }

  return (
    <StatsHeritageReadShell
      editLabel={core.editMeta.editLabel}
      onEdit={core.openEdit}
    >
      {core.readContent}
    </StatsHeritageReadShell>
  );
}

/** Edit row — mirrors {@link IdentityReadRow} density with inline fields. */
export function IdentityEditRow({
  tone = 'default',
  index,
  children,
  trailing,
  className,
}: {
  tone?: 'class' | 'bond' | 'default';
  index?: number;
  children: ReactNode;
  trailing?: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        'identity-edit-row',
        tone !== 'default' && `identity-edit-row-${tone}`,
        className
      )}
    >
      {index !== undefined ? (
        <span className="identity-edit-row-index" aria-hidden>
          {index}
        </span>
      ) : null}
      <div className="identity-edit-row-body">{children}</div>
      {trailing ? (
        <div className="identity-edit-row-actions">{trailing}</div>
      ) : null}
    </article>
  );
}

function appearanceTraits(
  details: IdentityFormValues['descriptionDetails']
): Array<{
  key: AppearanceTraitKey;
  label: string;
  value: string;
  Icon: LucideIcon;
  tone: string;
  visualKind: IdentityTraitVisualKind;
}> {
  return APPEARANCE_TRAIT_ORDER.flatMap(key => {
    const value = details[key]?.trim() ?? '';
    if (!value) return [];
    const meta = APPEARANCE_TRAIT_META[key];
    return [{ key, ...meta, value }];
  });
}

function IdentityReadEmpty({
  message,
  Icon,
}: {
  message: string;
  Icon: LucideIcon;
}) {
  return (
    <div className="identity-read-empty">
      <Icon className="identity-read-empty-icon" aria-hidden />
      <p>{message}</p>
    </div>
  );
}

/** Shared read/edit panel block — hook, appearance, story, etc. */
export function IdentityPanelBlock({
  tone,
  Icon,
  label,
  size = 'md',
  children,
}: {
  tone: string;
  Icon: LucideIcon;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        'identity-read-block',
        `identity-read-block-${tone}`,
        `identity-read-block-${size}`
      )}
    >
      <header className="identity-read-block-head">
        <span className="identity-read-block-icon-wrap" aria-hidden>
          <Icon className="identity-read-block-icon" />
        </span>
        {label ? (
          <span className="identity-read-block-label">{label}</span>
        ) : null}
      </header>
      <div className="identity-read-block-body">{children}</div>
    </section>
  );
}

function IdentityReadRow({
  label,
  value,
  tone = 'default',
  index,
}: {
  label: string;
  value: string;
  tone?: string;
  index?: number;
}) {
  return (
    <article className={cn('identity-read-row', `identity-read-row-${tone}`)}>
      {index !== undefined ? (
        <span className="identity-read-row-index" aria-hidden>
          {index}
        </span>
      ) : null}
      <div className="identity-read-row-copy">
        <span className="identity-read-row-label">{label}</span>
        <p className="identity-read-row-value identity-read-text-multiline">
          {value || '—'}
        </p>
      </div>
    </article>
  );
}

function IdentityReadDetailRows({ children }: { children: ReactNode }) {
  return <div className="identity-read-detail-rows">{children}</div>;
}

export function profileIdentityRead(state: IdentityFormValues) {
  const identity = normalizeIdentityFormValues(state);
  const traits = appearanceTraits(identity.descriptionDetails);
  const hasContent =
    Boolean(identity.name?.trim()) ||
    Boolean(identity.pronouns?.trim()) ||
    Boolean(identity.calling?.trim()) ||
    Boolean(identity.description?.trim()) ||
    traits.length > 0;

  if (!hasContent) {
    return (
      <IdentityReadEmpty
        Icon={UserCircle}
        message="Tap to add name, look, and story hook."
      />
    );
  }

  return (
    <article className="identity-read-panel identity-read-panel-profile">
      <header className="identity-read-profile-hero">
        <span className="identity-read-profile-icon-wrap" aria-hidden>
          <UserCircle className="identity-read-profile-icon" />
        </span>
        <div className="identity-read-profile-copy">
          <h4 className="identity-read-profile-name">
            {identity.name?.trim() || 'Unnamed hero'}
          </h4>
          {identity.calling?.trim() || identity.pronouns?.trim() ? (
            <div className="identity-read-profile-chips">
              {identity.calling?.trim() ? (
                <span className="identity-read-chip identity-read-chip-calling">
                  <Sparkles className="identity-read-chip-icon" aria-hidden />
                  {identity.calling.trim()}
                </span>
              ) : null}
              {identity.pronouns?.trim() ? (
                <span className="identity-read-chip identity-read-chip-pronouns">
                  {identity.pronouns.trim()}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </header>

      {identity.description?.trim() ? (
        <IdentityPanelBlock tone="hook" Icon={MessageSquareQuote} size="sm">
          <p className="identity-read-text identity-read-text-multiline">
            {identity.description.trim()}
          </p>
        </IdentityPanelBlock>
      ) : null}

      {traits.length > 0 ? (
        <IdentityPanelBlock
          tone="look"
          Icon={ScanFace}
          label="Appearance"
          size="md"
        >
          <div className="identity-read-trait-grid">
            {traits.map(({ key, ...trait }) => (
              <IdentityTraitTile key={key} {...trait} />
            ))}
          </div>
        </IdentityPanelBlock>
      ) : null}
    </article>
  );
}

export function backgroundIdentityRead(
  state: IdentityFormValues,
  classSelectionName?: string
) {
  const identity = normalizeIdentityFormValues(state);
  const hasStory = Boolean(identity.background?.trim());
  const filledAnswers = getFilledBackgroundAnswers(identity.backgroundAnswers);
  const hasItem = Boolean(identity.classStartingItem?.trim());
  const hasContent = hasStory || filledAnswers.length > 0 || hasItem;

  if (!hasContent) {
    return (
      <IdentityReadEmpty
        Icon={ScrollText}
        message="Tap to write background story and class answers."
      />
    );
  }

  return (
    <article className="identity-read-panel identity-read-panel-background">
      {hasStory ? (
        <IdentityPanelBlock
          tone="story"
          Icon={ScrollText}
          label="Background story"
          size="lg"
        >
          <p className="identity-read-text identity-read-text-story identity-read-text-multiline">
            {identity.background?.trim()}
          </p>
        </IdentityPanelBlock>
      ) : null}

      {filledAnswers.length > 0 ? (
        <IdentityPanelBlock
          tone="class"
          Icon={GraduationCap}
          label="Class background"
          size="md"
        >
          <IdentityReadDetailRows>
            {filledAnswers.map((item, index) => (
              <IdentityReadRow
                key={`${item.question}-${index}`}
                tone="class"
                label={item.question}
                value={item.answer?.trim() ?? ''}
                index={index + 1}
              />
            ))}
          </IdentityReadDetailRows>
        </IdentityPanelBlock>
      ) : null}

      {hasItem ? (
        <IdentityPanelBlock
          tone="item"
          Icon={Package}
          label="Starting item"
          size="sm"
        >
          <p className="identity-read-item-value">
            {identity.classStartingItem}
          </p>
          {classSelectionName ? (
            <span className="identity-read-item-meta">
              From {classSelectionName}
            </span>
          ) : null}
        </IdentityPanelBlock>
      ) : null}
    </article>
  );
}

export function connectionsIdentityRead(state: IdentityFormValues) {
  const connections = state.connections ?? [];
  const filled = connections.filter(c => c.prompt?.trim() || c.answer?.trim());

  if (filled.length === 0) {
    return (
      <IdentityReadEmpty
        Icon={Link2}
        message="Tap to add party bonds and relationships."
      />
    );
  }

  return (
    <article className="identity-read-panel identity-read-panel-connections">
      <header className="identity-read-bonds-head">
        <span className="identity-read-bonds-icon-wrap" aria-hidden>
          <HeartHandshake className="identity-read-bonds-icon" />
        </span>
        <span className="identity-read-bonds-count">
          {filled.length} bond{filled.length === 1 ? '' : 's'}
        </span>
      </header>
      <IdentityReadDetailRows>
        {filled.map((connection, index) => (
          <IdentityReadRow
            key={`${connection.prompt}-${index}`}
            tone="bond"
            label={connection.prompt?.trim() || 'Connection'}
            value={connection.answer?.trim() ?? ''}
            index={index + 1}
          />
        ))}
      </IdentityReadDetailRows>
    </article>
  );
}
