import type { TabProps } from '@/components/character-sheet/types';
import {
  IdentityForm,
  type IdentityFormSection,
} from '@/components/identity-editor/identity-form';

type IdentityEditorSliceProps = Pick<TabProps, 'state' | 'handlers'>;

function IdentityEditorSlice({
  state,
  handlers,
  sections,
}: IdentityEditorSliceProps & {
  sections: IdentityFormSection[];
}) {
  return (
    <div className="identity-edit-root">
      <IdentityForm
        defaultValues={state.identity}
        onSubmit={handlers.setIdentity}
        hideButtons
        liveSave
        embedded
        combat
        sections={sections}
        classSelectionName={state.classSelection?.className}
      />
    </div>
  );
}

export function IdentityProfileEditor(props: IdentityEditorSliceProps) {
  return <IdentityEditorSlice {...props} sections={['basic', 'appearance']} />;
}

export function IdentityBackgroundEditor(props: IdentityEditorSliceProps) {
  return (
    <IdentityEditorSlice
      {...props}
      sections={['background', 'classBackground', 'startingItem']}
    />
  );
}

export function IdentityConnectionsEditor(props: IdentityEditorSliceProps) {
  return <IdentityEditorSlice {...props} sections={['connections']} />;
}
