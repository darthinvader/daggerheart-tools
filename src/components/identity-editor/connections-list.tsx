import type { AnyFieldApi } from '@tanstack/react-form';
import { Plus, Trash2 } from 'lucide-react';

import { FormField } from '@/components/shared/form-fields';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { Connection } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

interface ConnectionsListProps {
  connections: Connection[];
  form: {
    Field: React.ComponentType<{
      name: string;
      children: (field: AnyFieldApi) => React.ReactNode;
    }>;
  };
  onAdd: () => void;
  onRemove: (index: number) => void;
  embedded?: boolean;
}

export function ConnectionsList({
  connections,
  form,
  onAdd,
  onRemove,
  embedded = false,
}: ConnectionsListProps) {
  return (
    <div
      className={embedded ? 'identity-form-block' : 'space-y-4'}
      aria-label={embedded ? 'Character connections' : undefined}
    >
      {!embedded ? (
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Connections</h3>
          <Button type="button" variant="outline" size="sm" onClick={onAdd}>
            <Plus className="mr-1 size-4" aria-hidden />
            Add Connection
          </Button>
        </div>
      ) : null}

      {connections.length === 0 ? (
        <p className="identity-form-empty text-muted-foreground text-sm">
          No connections yet. Add a bond with another character or NPC.
        </p>
      ) : (
        <div className="identity-connection-list">
          {connections.map((connection, index) => (
            <div
              key={`${connection.prompt}-${index}`}
              className={cn(
                'identity-connection-row',
                embedded && 'identity-connection-row-embedded'
              )}
            >
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="identity-connection-remove"
                onClick={() => onRemove(index)}
                aria-label={`Remove connection ${index + 1}`}
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
              <div className="identity-connection-fields">
                <form.Field name={`connections[${index}].prompt`}>
                  {(subField: AnyFieldApi) => (
                    <FormField
                      label="Prompt"
                      htmlFor={`connection-prompt-${index}`}
                    >
                      <Input
                        id={`connection-prompt-${index}`}
                        placeholder="e.g., Who saved your life?"
                        value={subField.state.value as string}
                        onChange={e => subField.handleChange(e.target.value)}
                        onBlur={subField.handleBlur}
                      />
                    </FormField>
                  )}
                </form.Field>
                <form.Field name={`connections[${index}].answer`}>
                  {(subField: AnyFieldApi) => (
                    <FormField
                      label="Answer"
                      htmlFor={`connection-answer-${index}`}
                    >
                      <Textarea
                        id={`connection-answer-${index}`}
                        placeholder="Describe the connection..."
                        value={subField.state.value as string}
                        onChange={e => subField.handleChange(e.target.value)}
                        onBlur={subField.handleBlur}
                        rows={2}
                      />
                    </FormField>
                  )}
                </form.Field>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
