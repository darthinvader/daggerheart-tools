/**
 * Shared "new character" draft form — name + Evasion/HP/Stress fields.
 * Used by the standalone Add Character dialog and the campaign dialog's
 * Manual Entry tab so both stay visually in sync.
 */
import { Heart, Shield, Zap } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import type { NewCharacterDraft } from './types';

function StatField({
  id,
  label,
  hint,
  icon,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={id}
        className="flex items-center gap-1.5 text-sm font-medium"
      >
        {icon}
        {label}
      </Label>
      <Input
        id={id}
        type="number"
        value={value}
        onChange={event => onChange(event.target.value)}
        className="h-10"
        placeholder={placeholder}
      />
      <p className="text-muted-foreground text-[10px]">{hint}</p>
    </div>
  );
}

export function CharacterDraftForm({
  draft,
  onDraftChange,
  idPrefix = 'char',
}: {
  draft: NewCharacterDraft;
  onDraftChange: (draft: NewCharacterDraft) => void;
  idPrefix?: string;
}) {
  return (
    <div className="space-y-5 py-2">
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-name`} className="text-sm font-medium">
          Character Name
        </Label>
        <Input
          id={`${idPrefix}-name`}
          value={draft.name}
          onChange={event =>
            onDraftChange({ ...draft, name: event.target.value })
          }
          placeholder="Enter character name"
          className="h-10"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatField
          id={`${idPrefix}-evasion`}
          label="Evasion"
          hint="Difficulty to hit"
          icon={<Shield className="size-3.5 text-blue-500" />}
          value={draft.evasion}
          placeholder="10"
          onChange={evasion => onDraftChange({ ...draft, evasion })}
        />
        <StatField
          id={`${idPrefix}-hp`}
          label="HP Max"
          hint="Maximum hit points"
          icon={<Heart className="size-3.5 text-red-500" />}
          value={draft.hpMax}
          placeholder="20"
          onChange={hpMax => onDraftChange({ ...draft, hpMax })}
        />
        <StatField
          id={`${idPrefix}-stress`}
          label="Stress Max"
          hint="Maximum stress"
          icon={<Zap className="size-3.5 text-purple-500" />}
          value={draft.stressMax}
          placeholder="10"
          onChange={stressMax => onDraftChange({ ...draft, stressMax })}
        />
      </div>
    </div>
  );
}
