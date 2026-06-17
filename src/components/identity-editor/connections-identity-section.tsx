import type { AnyFieldApi } from '@tanstack/react-form';
import { HeartHandshake, Plus, Trash2 } from 'lucide-react';

import { IdentityEditRow } from '@/components/identity/identity-studio-parts';
import type { Connection } from '@/lib/schemas/character-state';

interface ConnectionsIdentitySectionProps {
  form: {
    Field: React.ComponentType<{
      name: string;
      children: (field: AnyFieldApi) => React.ReactNode;
    }>;
  };
  connections: Connection[];
  onAdd: () => void;
  onRemove: (index: number) => void;
}

function ConnectionEditRow({
  index,
  form,
  onRemove,
}: {
  index: number;
  form: ConnectionsIdentitySectionProps['form'];
  onRemove: () => void;
}) {
  return (
    <IdentityEditRow
      tone="bond"
      index={index + 1}
      trailing={
        <button
          type="button"
          className="identity-edit-row-remove"
          aria-label={`Remove connection ${index + 1}`}
          onClick={onRemove}
        >
          <Trash2 className="size-3" aria-hidden />
        </button>
      }
    >
      <form.Field name={`connections[${index}].prompt`}>
        {(subField: AnyFieldApi) => (
          <input
            type="text"
            className="identity-edit-field-input identity-edit-field-prompt"
            placeholder="Prompt — e.g., Who saved your life?"
            value={subField.state.value as string}
            onChange={e => subField.handleChange(e.target.value)}
            onBlur={subField.handleBlur}
          />
        )}
      </form.Field>
      <form.Field name={`connections[${index}].answer`}>
        {(subField: AnyFieldApi) => (
          <textarea
            className="identity-edit-field-input identity-edit-field-body"
            placeholder="Describe the connection…"
            value={subField.state.value as string}
            onChange={e => subField.handleChange(e.target.value)}
            onBlur={subField.handleBlur}
            rows={2}
          />
        )}
      </form.Field>
    </IdentityEditRow>
  );
}

/** Connections editor — same shell as {@link connectionsIdentityRead}. */
export function ConnectionsIdentitySection({
  form,
  connections,
  onAdd,
  onRemove,
}: ConnectionsIdentitySectionProps) {
  return (
    <article className="identity-read-panel identity-read-panel-connections">
      <header className="identity-read-bonds-head">
        <span className="identity-read-bonds-icon-wrap" aria-hidden>
          <HeartHandshake className="identity-read-bonds-icon" />
        </span>
        <span className="identity-read-bonds-count">
          {connections.length} bond{connections.length === 1 ? '' : 's'}
        </span>
      </header>

      {connections.length === 0 ? (
        <p className="identity-form-empty text-muted-foreground text-sm">
          No connections yet. Add a bond with another character or NPC.
        </p>
      ) : (
        <div className="identity-edit-detail-rows">
          {connections.map((connection, index) => (
            <ConnectionEditRow
              key={`${connection.prompt}-${index}`}
              index={index}
              form={form}
              onRemove={() => onRemove(index)}
            />
          ))}
        </div>
      )}

      <div className="identity-form-add-row">
        <button type="button" className="identity-edit-add-btn" onClick={onAdd}>
          <Plus className="mr-0.5 inline size-3.5" aria-hidden />
          Add connection
        </button>
      </div>
    </article>
  );
}
