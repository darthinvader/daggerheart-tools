/**
 * Shared create/edit form body for homebrew content.
 *
 * Extracted from homebrew-form-dialog.tsx so the campaign dialog and the
 * inline HomebrewEditorPanel (/homebrew routes) share the visibility strip
 * and the type-form submit wiring without copy-paste forks.
 */
import { FileEdit, Globe, Lock } from 'lucide-react';
import type { ElementType } from 'react';
import { useMemo, useState } from 'react';

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type {
  HomebrewContent,
  HomebrewContentType,
  HomebrewVisibility,
} from '@/lib/schemas/homebrew';

import { HomebrewComments } from './homebrew-comments';
import { getHomebrewForm } from './homebrew-form-registry';

const VISIBILITY_OPTIONS: {
  value: HomebrewVisibility;
  label: string;
  description: string;
  icon: ElementType;
  color: string;
}[] = [
  {
    value: 'private',
    label: 'Private',
    description: 'Only you can see this homebrew content.',
    icon: Lock,
    color: 'text-amber-500',
  },
  {
    value: 'draft',
    label: 'Draft',
    description:
      'Work in progress — only you and invited collaborators can see it.',
    icon: FileEdit,
    color: 'text-sky-500',
  },
  {
    value: 'public',
    label: 'Public',
    description: 'Released — visible to everyone in Browse Homebrew.',
    icon: Globe,
    color: 'text-green-500',
  },
];

interface HomebrewVisibilityStripProps {
  visibility: HomebrewVisibility;
  onVisibilityChange: (visibility: HomebrewVisibility) => void;
}

/** Owner-only visibility picker strip (hidden for editor collaborators). */
function HomebrewVisibilityStrip({
  visibility,
  onVisibilityChange,
}: HomebrewVisibilityStripProps) {
  const visibilityOptions = VISIBILITY_OPTIONS;

  const visibilityDescription = useMemo(() => {
    return (
      VISIBILITY_OPTIONS.find(option => option.value === visibility)
        ?.description ?? ''
    );
  }, [visibility]);

  return (
    <section className="border-border/60 bg-muted/20 flex flex-col gap-2 rounded-lg border px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5">
        <h3 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
          Visibility
        </h3>
        <p className="text-muted-foreground text-xs">{visibilityDescription}</p>
      </div>

      <div className="flex items-center gap-2">
        <Label htmlFor="visibility" className="sr-only">
          Visibility
        </Label>
        <Select
          value={visibility}
          onValueChange={value =>
            onVisibilityChange(value as HomebrewVisibility)
          }
        >
          <SelectTrigger id="visibility" className="h-8 w-50 text-xs">
            <SelectValue placeholder="Select visibility" />
          </SelectTrigger>
          <SelectContent>
            {visibilityOptions.map(option => {
              const Icon = option.icon;
              return (
                <SelectItem key={option.value} value={option.value}>
                  <span className="flex items-center gap-2">
                    <Icon className={`size-3.5 ${option.color}`} />
                    {option.label}
                  </span>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}

export interface HomebrewFormBodyProps {
  contentType: HomebrewContentType;
  initialData?: HomebrewContent;
  onSubmit: (data: {
    content: HomebrewContent['content'];
    visibility: HomebrewVisibility;
  }) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  defaultVisibility?: HomebrewVisibility;
  /** Editors (collaborators) get false — the Visibility section is hidden. */
  isOwner?: boolean;
  /** Pass false when the host renders its own footer actions (inline panel). */
  showActions?: boolean;
}

/**
 * Visibility strip + per-type form + comments for existing content. Holds the
 * visibility state and adapts the type form's submit into the
 * `{ content, visibility }` payload both hosts expect.
 */
export function HomebrewFormBody({
  contentType,
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  defaultVisibility = 'draft',
  isOwner = true,
  showActions = true,
}: HomebrewFormBodyProps) {
  const [visibility, setVisibility] = useState<HomebrewVisibility>(
    initialData?.visibility ?? defaultVisibility
  );

  const renderForm = () => {
    const FormComponent = getHomebrewForm(contentType);
    if (!FormComponent) {
      return <div>Unknown content type</div>;
    }

    return (
      <FormComponent
        initialData={initialData?.content}
        onSubmit={(content: HomebrewContent['content']) =>
          onSubmit({ content, visibility })
        }
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        showActions={showActions}
      />
    );
  };

  return (
    <div className="space-y-3">
      {isOwner && (
        <HomebrewVisibilityStrip
          visibility={visibility}
          onVisibilityChange={setVisibility}
        />
      )}

      {renderForm()}

      {initialData?.id && <HomebrewComments homebrewId={initialData.id} />}
    </div>
  );
}
