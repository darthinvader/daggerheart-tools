import { useForm } from '@tanstack/react-form';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  type BackgroundQAPair,
  type Connection,
  DEFAULT_IDENTITY_FORM_VALUES,
  type IdentityFormValues,
} from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';
import { normalizeIdentityFormValues } from '@/lib/utils/identity-background';

import { AppearanceSection } from './appearance-section';
import { BackgroundIdentitySection } from './background-identity-section';
import { BackgroundSection } from './background-section';
import { BasicIdentitySection } from './basic-identity-section';
import { ClassBackgroundSection } from './class-background-section';
import { ClassStartingItemSection } from './class-starting-item-section';
import { ConnectionsIdentitySection } from './connections-identity-section';
import { ConnectionsList } from './connections-list';
import { IdentityLiveSave } from './identity-live-save';
import { ProfileIdentitySection } from './profile-identity-section';

export type IdentityFormSection =
  | 'basic'
  | 'appearance'
  | 'background'
  | 'classBackground'
  | 'startingItem'
  | 'connections';

const ALL_IDENTITY_SECTIONS: IdentityFormSection[] = [
  'basic',
  'appearance',
  'background',
  'classBackground',
  'startingItem',
  'connections',
];

interface IdentityFormProps {
  defaultValues?: Partial<IdentityFormValues>;
  onSubmit: (values: IdentityFormValues) => void;
  onCancel?: () => void;
  hideButtons?: boolean;
  liveSave?: boolean;
  embedded?: boolean;
  /** Heritage pick frame — compact panel editors matching read layout. */
  combat?: boolean;
  sections?: IdentityFormSection[];
  formRef?: React.MutableRefObject<{ submit: () => void } | null>;
  classSelectionName?: string;
}

type IdentitySectionForm = React.ComponentProps<
  typeof BasicIdentitySection
>['form'];

type ShowSection = (section: IdentityFormSection) => boolean;

function LegacyProfileSections({
  form,
  embedded,
  show,
}: {
  form: IdentitySectionForm;
  embedded: boolean;
  show: ShowSection;
}) {
  return (
    <>
      {show('basic') ? (
        <>
          <BasicIdentitySection form={form} embedded={embedded} />
          {!embedded && !show('appearance') ? <Separator /> : null}
        </>
      ) : null}
      {show('appearance') ? (
        <>
          <AppearanceSection form={form} embedded={embedded} />
          {!embedded &&
          (show('background') ||
            show('classBackground') ||
            show('startingItem') ||
            show('connections')) ? (
            <Separator />
          ) : null}
        </>
      ) : null}
    </>
  );
}

function LegacyBackgroundSections({
  form,
  embedded,
  show,
  backgroundAnswers,
  onBackgroundAnswersChange,
  classStartingItem,
  onStartingItemChange,
  classSelectionName,
}: {
  form: IdentitySectionForm;
  embedded: boolean;
  show: ShowSection;
  backgroundAnswers: BackgroundQAPair[];
  onBackgroundAnswersChange: (answers: BackgroundQAPair[]) => void;
  classStartingItem: string;
  onStartingItemChange: (value: string) => void;
  classSelectionName?: string;
}) {
  return (
    <>
      {show('background') ? (
        <>
          <BackgroundSection form={form} embedded={embedded} />
          {!embedded &&
          (show('classBackground') ||
            show('startingItem') ||
            show('connections')) ? (
            <Separator />
          ) : null}
        </>
      ) : null}
      {show('classBackground') ? (
        <>
          <ClassBackgroundSection
            answers={backgroundAnswers}
            onChange={onBackgroundAnswersChange}
            embedded={embedded}
          />
          {!embedded && (show('startingItem') || show('connections')) ? (
            <Separator />
          ) : null}
        </>
      ) : null}
      {show('startingItem') ? (
        <>
          <ClassStartingItemSection
            className={classSelectionName}
            value={classStartingItem}
            onChange={onStartingItemChange}
            embedded={embedded}
          />
          {!embedded && show('connections') ? <Separator /> : null}
        </>
      ) : null}
    </>
  );
}

export function IdentityForm({
  defaultValues,
  onSubmit,
  onCancel,
  hideButtons = false,
  liveSave = false,
  embedded = false,
  combat = false,
  sections = ALL_IDENTITY_SECTIONS,
  formRef,
  classSelectionName,
}: IdentityFormProps) {
  const mergedDefaults = useMemo(
    () =>
      normalizeIdentityFormValues({
        ...DEFAULT_IDENTITY_FORM_VALUES,
        ...defaultValues,
      }),
    [defaultValues]
  );
  const [connections, setConnections] = useState<Connection[]>(
    mergedDefaults.connections
  );
  const [backgroundAnswers, setBackgroundAnswers] = useState<
    BackgroundQAPair[]
  >(mergedDefaults.backgroundAnswers ?? []);
  const [classStartingItem, setClassStartingItem] = useState(
    mergedDefaults.classStartingItem ?? ''
  );

  const form = useForm({
    defaultValues: mergedDefaults,
    onSubmit: async ({ value }) => {
      onSubmit(value);
    },
  });

  useEffect(() => {
    if (formRef) {
      formRef.current = {
        submit: () => form.handleSubmit(),
      };
    }
  }, [formRef, form]);

  const show = (section: IdentityFormSection) => sections.includes(section);

  const studioProfile = combat && show('basic') && show('appearance');
  const studioBackground =
    combat &&
    show('background') &&
    show('classBackground') &&
    show('startingItem');
  const studioConnections = combat && show('connections');

  const handleAddConnection = () => {
    const newConnections = [...connections, { prompt: '', answer: '' }];
    setConnections(newConnections);
    form.setFieldValue('connections', newConnections);
  };

  const handleRemoveConnection = (index: number) => {
    const newConnections = connections.filter((_, i) => i !== index);
    setConnections(newConnections);
    form.setFieldValue('connections', newConnections);
  };

  const handleBackgroundAnswersChange = (answers: BackgroundQAPair[]) => {
    setBackgroundAnswers(answers);
    form.setFieldValue('backgroundAnswers', answers);
  };

  const handleStartingItemChange = (value: string) => {
    setClassStartingItem(value);
    form.setFieldValue('classStartingItem', value);
  };

  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className={cn(
        embedded ? 'identity-studio-form' : 'space-y-6',
        combat && 'identity-studio-form-combat identity-edit-stack'
      )}
    >
      {studioProfile ? (
        <ProfileIdentitySection form={form} />
      ) : (
        <LegacyProfileSections form={form} embedded={embedded} show={show} />
      )}

      {studioBackground ? (
        <BackgroundIdentitySection
          form={form}
          backgroundAnswers={backgroundAnswers}
          onBackgroundAnswersChange={handleBackgroundAnswersChange}
          classStartingItem={classStartingItem}
          onStartingItemChange={handleStartingItemChange}
          classSelectionName={classSelectionName}
        />
      ) : (
        <LegacyBackgroundSections
          form={form}
          embedded={embedded}
          show={show}
          backgroundAnswers={backgroundAnswers}
          onBackgroundAnswersChange={handleBackgroundAnswersChange}
          classStartingItem={classStartingItem}
          onStartingItemChange={handleStartingItemChange}
          classSelectionName={classSelectionName}
        />
      )}

      {liveSave ? (
        <form.Subscribe selector={state => state.values}>
          {values => (
            <IdentityLiveSave
              values={values}
              connections={connections}
              backgroundAnswers={backgroundAnswers}
              onSubmit={onSubmit}
            />
          )}
        </form.Subscribe>
      ) : null}

      {studioConnections ? (
        <ConnectionsIdentitySection
          form={form}
          connections={connections}
          onAdd={handleAddConnection}
          onRemove={handleRemoveConnection}
        />
      ) : show('connections') ? (
        <ConnectionsList
          connections={connections}
          form={form}
          onAdd={handleAddConnection}
          onRemove={handleRemoveConnection}
          embedded={embedded}
        />
      ) : null}

      {!hideButtons && (
        <>
          <Separator />
          <div className="flex justify-end gap-2">
            {onCancel ? (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            ) : null}
            <form.Subscribe
              selector={state => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <Button type="submit" disabled={!canSubmit}>
                  {isSubmitting ? 'Saving...' : 'Save Identity'}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </>
      )}
    </form>
  );
}
