import type { ReactNode } from 'react';

import { HeritagePickFrameProvider } from '@/components/stats/stats-heritage-pick-flow';
import { Button } from '@/components/ui/button';

export function SectionInlineEditFooter({
  onCancel,
  onSave,
  saveLabel = 'Save',
  cancelLabel = 'Cancel',
  canSave = true,
}: {
  onCancel: () => void;
  onSave: () => void;
  saveLabel?: string;
  cancelLabel?: string;
  canSave?: boolean;
}) {
  return (
    <div className="section-inline-edit-footer flex flex-wrap justify-end gap-2">
      <Button type="button" variant="outline" size="sm" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <Button type="button" size="sm" onClick={onSave} disabled={!canSave}>
        {saveLabel}
      </Button>
    </div>
  );
}

export function SectionInlineEditFrame({
  title,
  ariaLabel,
  onClose,
  onSave,
  saveLabel,
  cancelLabel,
  canSave,
  footer,
  children,
}: {
  title: string;
  ariaLabel: string;
  onClose: () => void;
  onSave?: () => void;
  saveLabel?: string;
  cancelLabel?: string;
  canSave?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const resolvedFooter =
    footer ??
    (onSave ? (
      <SectionInlineEditFooter
        onCancel={onClose}
        onSave={onSave}
        saveLabel={saveLabel}
        cancelLabel={cancelLabel}
        canSave={canSave}
      />
    ) : null);

  return (
    <HeritagePickFrameProvider
      title={title}
      ariaLabel={ariaLabel}
      onClose={onClose}
      footer={resolvedFooter}
    >
      {children}
    </HeritagePickFrameProvider>
  );
}
