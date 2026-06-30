import { Plus, Zap } from 'lucide-react';
import type { ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  BuildStudioBody,
  type BuildStudioMeta,
} from '@/components/shared/build-studio-parts';
import { Button } from '@/components/ui/button';

const ACTIONS_STUDIO_META = {
  'table-actions': {
    title: 'Table actions',
    blurb: 'Custom shortcuts — SRD actions stay in Combat',
    Icon: Zap,
  },
} satisfies Record<string, BuildStudioMeta>;

export function ActionsHeaderTrailing({
  count,
  onAdd,
  readOnly,
}: {
  count: number;
  onAdd: () => void;
  readOnly?: boolean;
}) {
  if (readOnly) return null;

  return (
    <div className="actions-studio-header-actions">
      <span className="actions-studio-header-stats">
        {count} {count === 1 ? 'shortcut' : 'shortcuts'}
      </span>
      <Button
        type="button"
        size="sm"
        onClick={onAdd}
        className="actions-studio-add-shortcut h-7 gap-1 px-2 text-xs"
      >
        <Plus className="size-3.5" />
        Add
      </Button>
    </div>
  );
}

export function ActionsStudioBody({
  surface,
  trailing,
  children,
}: {
  surface?: RestStudioSurface;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <BuildStudioBody
      namespace="actions"
      surface={surface}
      meta={ACTIONS_STUDIO_META['table-actions']}
      trailing={trailing}
      headerMinimal
    >
      {children}
    </BuildStudioBody>
  );
}

export function ActionsStudioEmptyHint({
  onAdd,
  readOnly,
}: {
  onAdd: () => void;
  readOnly?: boolean;
}) {
  return (
    <div className="notes-studio-empty flex flex-col items-center gap-2 text-center">
      <p className="text-muted-foreground text-xs">No custom shortcuts yet.</p>
      {!readOnly ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-7 text-xs"
          onClick={onAdd}
        >
          <Plus className="mr-1 size-3.5" />
          Add shortcut
        </Button>
      ) : null}
    </div>
  );
}
