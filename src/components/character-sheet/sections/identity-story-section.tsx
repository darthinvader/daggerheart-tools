import type { TabProps } from '@/components/demo/demo-types';
import { IdentityForm } from '@/components/identity-editor/identity-form';

import { CharacterSectionPane } from '../section-layout';

/** Inline wizard-quality identity editing — no modal required in build mode. */
export function IdentityStorySection({ state, handlers }: TabProps) {
  return (
    <CharacterSectionPane>
      <IdentityForm
        defaultValues={state.identity}
        onSubmit={handlers.setIdentity}
        classSelectionName={state.classSelection?.className}
      />
    </CharacterSectionPane>
  );
}
