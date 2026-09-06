import type { ChangeEvent } from 'react';
import { useCallback } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import {
  COMPANION_ATTACK_SUGGESTIONS,
  COMPANION_TYPE_SUGGESTIONS,
} from '@/components/companion/constants';
import {
  type CompanionState,
  DEFAULT_COMPANION_STATE,
} from '@/components/companion/types';
import { EXAMPLE_EXPERIENCES } from '@/components/companion/types';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

function getCompanionState(
  companion: CompanionState | null | undefined
): CompanionState {
  return companion ?? DEFAULT_COMPANION_STATE;
}

function updateCompanionState(
  companion: CompanionState | null | undefined,
  update: Partial<CompanionState>
): CompanionState {
  return { ...getCompanionState(companion), ...update };
}

function updateCompanionExperience(
  companion: CompanionState | null | undefined,
  index: number,
  name: string
): CompanionState {
  const base = getCompanionState(companion);
  const experiences = base.experiences.map((experience, experienceIndex) =>
    experienceIndex === index ? { ...experience, name } : experience
  );
  return { ...base, experiences };
}

export function CompanionSection({
  state,
  handlers,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
}) {
  const handleCompanionUpdate = useCallback(
    (next: CompanionState) => {
      handlers.setCompanion(next);
      handlers.setCompanionEnabled(true);
    },
    [handlers]
  );

  const handleNameChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      handleCompanionUpdate(
        updateCompanionState(state.companion, { name: event.target.value })
      );
    },
    [handleCompanionUpdate, state.companion]
  );

  const handleTypeChange = useCallback(
    (value: string) => {
      handleCompanionUpdate(
        updateCompanionState(state.companion, { type: value })
      );
    },
    [handleCompanionUpdate, state.companion]
  );

  const handleExperienceOneChange = useCallback(
    (value: string) => {
      handleCompanionUpdate(
        updateCompanionExperience(state.companion, 0, value)
      );
    },
    [handleCompanionUpdate, state.companion]
  );

  const handleExperienceTwoChange = useCallback(
    (value: string) => {
      handleCompanionUpdate(
        updateCompanionExperience(state.companion, 1, value)
      );
    },
    [handleCompanionUpdate, state.companion]
  );

  const handleAttackChange = useCallback(
    (value: string) => {
      handleCompanionUpdate(
        updateCompanionState(state.companion, { standardAttack: value })
      );
    },
    [handleCompanionUpdate, state.companion]
  );

  return (
    <div className="space-y-3">
      <p className="text-muted-foreground text-sm">
        Beastbound Rangers travel with an animal companion. Fill in every field
        below — your companion appears on the sheet once setup is complete.
      </p>
      <Input
        placeholder="Companion name"
        value={state.companion?.name ?? ''}
        onChange={handleNameChange}
      />
      <Select
        value={state.companion?.type ?? ''}
        onValueChange={handleTypeChange}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select a creature type" />
        </SelectTrigger>
        <SelectContent>
          {COMPANION_TYPE_SUGGESTIONS.map(type => (
            <SelectItem key={type} value={type}>
              {type}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          value={state.companion?.experiences?.[0]?.name ?? ''}
          onValueChange={handleExperienceOneChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Companion experience #1" />
          </SelectTrigger>
          <SelectContent>
            {EXAMPLE_EXPERIENCES.map(exp => (
              <SelectItem key={exp} value={exp}>
                {exp}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={state.companion?.experiences?.[1]?.name ?? ''}
          onValueChange={handleExperienceTwoChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Companion experience #2" />
          </SelectTrigger>
          <SelectContent>
            {EXAMPLE_EXPERIENCES.map(exp => (
              <SelectItem key={exp} value={exp}>
                {exp}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Select
        value={state.companion?.standardAttack ?? ''}
        onValueChange={handleAttackChange}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select an attack" />
        </SelectTrigger>
        <SelectContent>
          {COMPANION_ATTACK_SUGGESTIONS.map(attack => (
            <SelectItem key={attack} value={attack}>
              {attack}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
