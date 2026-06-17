import type { AnyFieldApi } from '@tanstack/react-form';

import {
  APPEARANCE_TRAIT_META,
  APPEARANCE_TRAIT_ORDER,
} from '@/components/identity/identity-trait-fields';
import { FormField } from '@/components/shared/form-fields';
import { Input } from '@/components/ui/input';

import { SelectableTraitField } from './selectable-trait-field';

interface FormProps {
  Field: React.ComponentType<{
    name: string;
    children: (field: AnyFieldApi) => React.ReactNode;
  }>;
}

interface AppearanceSectionProps {
  form: FormProps;
  embedded?: boolean;
}

export function AppearanceSection({
  form,
  embedded = false,
}: AppearanceSectionProps) {
  return (
    <section
      className={embedded ? 'identity-form-block' : 'space-y-4'}
      aria-label={embedded ? 'Physical appearance fields' : undefined}
    >
      {!embedded ? (
        <h2 className="text-xl font-semibold">Physical Appearance</h2>
      ) : null}

      <div className="identity-form-grid">
        {APPEARANCE_TRAIT_ORDER.slice(0, 4).map(key => {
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
            />
          );
        })}
      </div>

      {APPEARANCE_TRAIT_ORDER.slice(4).map(key => {
        const meta = APPEARANCE_TRAIT_META[key];
        if (key === 'other') {
          return (
            <form.Field key={key} name={`descriptionDetails.${key}`}>
              {(field: AnyFieldApi) => (
                <FormField
                  label={meta.label}
                  htmlFor={key}
                  error={field.state.meta.errors.join(', ')}
                >
                  <Input
                    id={key}
                    placeholder={meta.placeholder}
                    value={(field.state.value as string) ?? ''}
                    onChange={e => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </FormField>
              )}
            </form.Field>
          );
        }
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
          />
        );
      })}
    </section>
  );
}
