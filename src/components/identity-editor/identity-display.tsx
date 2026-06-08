import { User } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';

import { EditableSection } from '@/components/shared/editable-section';
import { IdentityFieldGuard } from '@/components/shared/sheet-section-guard';
import {
  type SheetDisplayModeProps,
  showsHeaderEditButton,
  showsInlineEditButton,
} from '@/lib/character-sheet/section-mode';
import type { IdentityFormValues } from '@/lib/schemas/character-state';
import type { QuickViewPreferences } from '@/lib/schemas/quick-view';
import { cn } from '@/lib/utils';

import { ClassBackgroundSection } from './class-background-section';
import { ClassStartingItemSection } from './class-starting-item-section';
import { IdentityEditor } from './identity-editor';
import {
  AppearanceSection,
  BackgroundSection,
  ConnectionsSection,
  DescriptionSection,
  IdentityHeader,
} from './identity-sections';

interface IdentityDisplayProps extends SheetDisplayModeProps {
  identity: IdentityFormValues;
  onChange?: (identity: IdentityFormValues) => void;
  className?: string;
  classSelectionName?: string;
  quickView?: QuickViewPreferences;
  readOnly?: boolean;
  /** Hide card header when parent section supplies the title */
  hideHeader?: boolean;
}

function EmptyIdentity() {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <User className="size-10 opacity-50" />
      <p className="text-muted-foreground mt-2">No identity set</p>
      <p className="text-muted-foreground text-sm">
        Click edit to define your character&apos;s identity
      </p>
    </div>
  );
}

function IdentityContent({
  identity,
  classSelectionName,
  quickView,
  readOnly,
  onChange,
}: {
  identity: IdentityFormValues;
  classSelectionName?: string;
  quickView?: QuickViewPreferences;
  readOnly?: boolean;
  onChange?: (identity: IdentityFormValues) => void;
}) {
  const hasName = identity.name?.trim();
  const hasDescription = identity.description?.trim();
  const hasBackground = identity.background?.trim();
  const hasBackgroundAnswers = (identity.backgroundAnswers?.length ?? 0) > 0;
  const hasAppearance = Object.values(identity.descriptionDetails || {}).some(
    v => v?.trim()
  );
  const hasConnections = identity.connections?.length > 0;
  const hasClassItem = Boolean(identity.classStartingItem?.trim());

  const isEmpty =
    !hasName &&
    !hasDescription &&
    !hasBackground &&
    !hasBackgroundAnswers &&
    !hasAppearance &&
    !hasConnections &&
    !hasClassItem;

  if (isEmpty) {
    return <EmptyIdentity />;
  }

  return (
    <div className="space-y-4">
      <IdentityHeader identity={identity} quickView={quickView} />
      <IdentityFieldGuard field="description" preferences={quickView}>
        <DescriptionSection description={identity.description} />
      </IdentityFieldGuard>
      <IdentityFieldGuard field="appearance" preferences={quickView}>
        <AppearanceSection details={identity.descriptionDetails} />
      </IdentityFieldGuard>
      <IdentityFieldGuard field="background" preferences={quickView}>
        <BackgroundSection background={identity.background} />
      </IdentityFieldGuard>
      <IdentityFieldGuard field="backgroundQuestions" preferences={quickView}>
        <ClassBackgroundSection
          answers={identity.backgroundAnswers ?? []}
          readOnly={readOnly}
          onChange={
            onChange
              ? answers => onChange({ ...identity, backgroundAnswers: answers })
              : undefined
          }
        />
      </IdentityFieldGuard>
      <IdentityFieldGuard field="classStartingItem" preferences={quickView}>
        <ClassStartingItemSection
          className={classSelectionName}
          value={identity.classStartingItem ?? ''}
          readOnly={readOnly}
          onChange={
            onChange
              ? value => onChange({ ...identity, classStartingItem: value })
              : undefined
          }
        />
      </IdentityFieldGuard>
      <IdentityFieldGuard field="connections" preferences={quickView}>
        <ConnectionsSection connections={identity.connections} />
      </IdentityFieldGuard>
    </div>
  );
}

export function IdentityDisplay({
  identity,
  onChange,
  className,
  classSelectionName,
  quickView,
  readOnly = false,
  playMode = false,
  buildMode = false,
  hideHeader = false,
}: IdentityDisplayProps) {
  const [isEditing, setIsEditing] = useState(false);
  const formRef = useRef<{ submit: () => void } | null>(null);

  const handleEditToggle = useCallback(() => {
    setIsEditing(prev => !prev);
  }, []);

  const handleSubmit = useCallback(
    (values: IdentityFormValues) => {
      onChange?.(values);
    },
    [onChange]
  );

  const handleSave = useCallback(() => {
    formRef.current?.submit();
  }, []);

  const editCtx = {
    playMode,
    buildMode,
    readOnly,
    hideHeader,
    canChange: Boolean(onChange),
  };

  return (
    <EditableSection
      title="Identity"
      icon={User}
      isEditing={isEditing}
      onEditToggle={handleEditToggle}
      onSave={handleSave}
      showEditButton={showsHeaderEditButton(editCtx)}
      showInlineEdit={showsInlineEditButton(editCtx)}
      editButtonLabel="Edit identity"
      hideHeader={hideHeader}
      modalSize="xl"
      className={cn(className)}
      editTitle="Edit Identity"
      editDescription="Define your character's name, pronouns, appearance, background, and connections."
      editContent={
        <IdentityEditor
          defaultValues={identity}
          onSubmit={handleSubmit}
          hideButtons
          formRef={formRef}
          classSelectionName={classSelectionName}
        />
      }
    >
      <IdentityContent
        identity={identity}
        classSelectionName={classSelectionName}
        quickView={quickView}
        readOnly={readOnly}
        onChange={onChange}
      />
    </EditableSection>
  );
}
