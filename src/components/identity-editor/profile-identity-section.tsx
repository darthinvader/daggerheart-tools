import type { AnyFieldApi } from '@tanstack/react-form';
import {
  MessageSquareQuote,
  ScanFace,
  Sparkles,
  UserCircle,
} from 'lucide-react';

import { IdentityPanelBlock } from '@/components/identity/identity-studio-parts';
import {
  APPEARANCE_TRAIT_META,
  APPEARANCE_TRAIT_ORDER,
} from '@/components/identity/identity-trait-fields';

import { SelectableTraitField } from './selectable-trait-field';

interface ProfileIdentitySectionProps {
  form: {
    Field: React.ComponentType<{
      name: string;
      children: (field: AnyFieldApi) => React.ReactNode;
    }>;
  };
}

/** Profile editor — same shell as {@link profileIdentityRead}. */
export function ProfileIdentitySection({ form }: ProfileIdentitySectionProps) {
  return (
    <article className="identity-read-panel identity-read-panel-profile">
      <header className="identity-read-profile-hero">
        <span className="identity-read-profile-icon-wrap" aria-hidden>
          <UserCircle className="identity-read-profile-icon" />
        </span>
        <div className="identity-read-profile-copy">
          <form.Field name="name">
            {(field: AnyFieldApi) => (
              <input
                id="name"
                className="identity-edit-field-input identity-edit-field-name"
                placeholder="Character name"
                value={field.state.value as string}
                onChange={e => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-label="Character name"
              />
            )}
          </form.Field>
          <div className="identity-read-profile-chips">
            <form.Field name="calling">
              {(field: AnyFieldApi) => (
                <label className="identity-read-chip identity-read-chip-calling identity-edit-chip">
                  <Sparkles className="identity-read-chip-icon" aria-hidden />
                  <input
                    id="calling"
                    className="identity-edit-chip-input"
                    placeholder="Calling"
                    value={field.state.value as string}
                    onChange={e => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </label>
              )}
            </form.Field>
            <form.Field name="pronouns">
              {(field: AnyFieldApi) => (
                <label className="identity-read-chip identity-read-chip-pronouns identity-edit-chip">
                  <input
                    id="pronouns"
                    className="identity-edit-chip-input"
                    placeholder="Pronouns"
                    value={field.state.value as string}
                    onChange={e => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </label>
              )}
            </form.Field>
          </div>
        </div>
      </header>

      <IdentityPanelBlock tone="hook" Icon={MessageSquareQuote} size="sm">
        <form.Field name="description">
          {(field: AnyFieldApi) => (
            <textarea
              id="description"
              className="identity-edit-field-input identity-read-text identity-read-text-multiline"
              placeholder="A one-line hook that captures who they are"
              value={field.state.value as string}
              onChange={e => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              rows={2}
              aria-label="Short description"
            />
          )}
        </form.Field>
      </IdentityPanelBlock>

      <IdentityPanelBlock
        tone="look"
        Icon={ScanFace}
        label="Appearance"
        size="md"
      >
        <div className="identity-read-trait-grid">
          {APPEARANCE_TRAIT_ORDER.map(key => {
            const meta = APPEARANCE_TRAIT_META[key];
            return (
              <SelectableTraitField
                key={key}
                form={form}
                name={`descriptionDetails.${key}`}
                label={meta.label}
                htmlFor={key}
                placeholder={meta.placeholder}
                suggestions={meta.suggestions}
                visualKind={meta.visualKind}
                traitIcon={meta.Icon}
                tone={meta.tone}
                variant="tile"
              />
            );
          })}
        </div>
      </IdentityPanelBlock>
    </article>
  );
}
