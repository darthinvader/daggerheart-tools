import type { AnyFieldApi } from '@tanstack/react-form';

import { FormField } from '@/components/shared/form-fields';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

import { SelectableTraitField } from './selectable-trait-field';
import { CALLING_SUGGESTIONS, PRONOUNS_SUGGESTIONS } from './trait-suggestions';

interface BasicIdentitySectionProps {
  form: {
    Field: React.ComponentType<{
      name: string;
      children: (field: AnyFieldApi) => React.ReactNode;
    }>;
  };
  embedded?: boolean;
}

export function BasicIdentitySection({
  form,
  embedded = false,
}: BasicIdentitySectionProps) {
  return (
    <section
      className={embedded ? 'identity-form-block' : 'space-y-4'}
      aria-label={embedded ? 'Basic identity fields' : undefined}
    >
      {!embedded ? (
        <h2 className="text-xl font-semibold">Basic Identity</h2>
      ) : null}

      <div className="identity-form-grid">
        <form.Field name="name">
          {(field: AnyFieldApi) => (
            <FormField
              label="Name"
              htmlFor="name"
              error={field.state.meta.errors.join(', ')}
            >
              <Input
                id="name"
                placeholder="Character name"
                value={field.state.value as string}
                onChange={e => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </FormField>
          )}
        </form.Field>

        <SelectableTraitField
          form={form}
          name="pronouns"
          label="Pronouns"
          htmlFor="pronouns"
          placeholder="e.g., they/them, she/her, he/him"
          suggestions={PRONOUNS_SUGGESTIONS}
        />
      </div>

      <SelectableTraitField
        form={form}
        name="calling"
        label="Calling"
        htmlFor="calling"
        placeholder="Your character's calling or title"
        suggestions={CALLING_SUGGESTIONS}
      />

      <form.Field name="description">
        {(field: AnyFieldApi) => (
          <FormField
            label="Description"
            htmlFor="description"
            error={field.state.meta.errors.join(', ')}
          >
            <Textarea
              id="description"
              placeholder="A brief description of your character"
              value={field.state.value as string}
              onChange={e => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              rows={embedded ? 2 : 3}
            />
          </FormField>
        )}
      </form.Field>
    </section>
  );
}
