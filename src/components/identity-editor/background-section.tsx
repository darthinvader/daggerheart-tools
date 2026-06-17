import type { AnyFieldApi } from '@tanstack/react-form';

import { FormField } from '@/components/shared/form-fields';
import { Textarea } from '@/components/ui/textarea';

interface BackgroundSectionProps {
  form: {
    Field: React.ComponentType<{
      name: string;
      children: (field: AnyFieldApi) => React.ReactNode;
    }>;
  };
  embedded?: boolean;
}

export function BackgroundSection({
  form,
  embedded = false,
}: BackgroundSectionProps) {
  return (
    <section
      className={embedded ? 'identity-form-block' : 'space-y-4'}
      aria-label={embedded ? 'Background story' : undefined}
    >
      {!embedded ? <h2 className="text-xl font-semibold">Background</h2> : null}
      <form.Field name="background">
        {(fieldApi: AnyFieldApi) => (
          <FormField
            label="Background Story"
            htmlFor="background"
            error={fieldApi.state.meta.errors.join(', ')}
          >
            <Textarea
              id="background"
              placeholder="Your character's history and backstory..."
              value={fieldApi.state.value as string}
              onChange={e => fieldApi.handleChange(e.target.value)}
              onBlur={fieldApi.handleBlur}
              rows={embedded ? 4 : 5}
            />
          </FormField>
        )}
      </form.Field>
    </section>
  );
}
