import { useForm } from '@tanstack/react-form';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  type BackgroundQAPair,
  type Connection,
  DEFAULT_IDENTITY_FORM_VALUES,
  type IdentityFormValues,
} from '@/lib/schemas/character-state';

import { AppearanceSection } from './appearance-section';
import { BackgroundSection } from './background-section';
import { BasicIdentitySection } from './basic-identity-section';
import { ClassBackgroundSection } from './class-background-section';
import { ClassStartingItemSection } from './class-starting-item-section';
import { ConnectionsList } from './connections-list';
import { IdentityLiveSave } from './identity-live-save';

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
  sections?: IdentityFormSection[];
  formRef?: React.MutableRefObject<{ submit: () => void } | null>;
  classSelectionName?: string;
}

export function IdentityForm({
  defaultValues,
  onSubmit,
  onCancel,
  hideButtons = false,
  liveSave = false,
  sections = ALL_IDENTITY_SECTIONS,
  formRef,
  classSelectionName,
}: IdentityFormProps) {
  const mergedDefaults = { ...DEFAULT_IDENTITY_FORM_VALUES, ...defaultValues };
  const [connections, setConnections] = useState<Connection[]>(
    mergedDefaults.connections
  );
  const [backgroundAnswers, setBackgroundAnswers] = useState<
    BackgroundQAPair[]
  >(mergedDefaults.backgroundAnswers ?? []);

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

  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-6"
    >
      {show('basic') ? (
        <>
          <BasicIdentitySection form={form} />
          {show('appearance') ? null : <Separator />}
        </>
      ) : null}

      {show('appearance') ? (
        <>
          <AppearanceSection form={form} />
          {show('background') ||
          show('classBackground') ||
          show('startingItem') ||
          show('connections') ? (
            <Separator />
          ) : null}
        </>
      ) : null}

      {show('background') ? (
        <>
          <BackgroundSection form={form} />
          {show('classBackground') ||
          show('startingItem') ||
          show('connections') ? (
            <Separator />
          ) : null}
        </>
      ) : null}

      {show('classBackground') ? (
        <>
          <ClassBackgroundSection
            answers={backgroundAnswers}
            onChange={answers => {
              setBackgroundAnswers(answers);
              form.setFieldValue('backgroundAnswers', answers);
            }}
          />
          {show('startingItem') || show('connections') ? <Separator /> : null}
        </>
      ) : null}

      {show('startingItem') ? (
        <>
          <form.Subscribe selector={state => state.values.classStartingItem}>
            {classStartingItem => (
              <ClassStartingItemSection
                className={classSelectionName}
                value={classStartingItem ?? ''}
                onChange={value =>
                  form.setFieldValue('classStartingItem', value)
                }
              />
            )}
          </form.Subscribe>
          {show('connections') ? <Separator /> : null}
        </>
      ) : null}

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

      {show('connections') ? (
        <ConnectionsList
          connections={connections}
          form={form}
          onAdd={handleAddConnection}
          onRemove={handleRemoveConnection}
        />
      ) : null}

      {!hideButtons && (
        <>
          <Separator />

          <div className="flex justify-end gap-2">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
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
