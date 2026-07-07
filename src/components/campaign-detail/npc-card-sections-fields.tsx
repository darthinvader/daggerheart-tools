/**
 * NPC card sections — editable fields.
 *
 * Basic info (name/title/status/faction/disposition), the long-form
 * description fields (description/motive/personality/history/secrets), the
 * freeform notes textarea, and the party-relationship role selector.
 */
import {
  Brain,
  FileText,
  Heart,
  Key,
  Scroll,
  Shield,
  Sparkles,
  User,
  Users,
} from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type {
  CampaignNPC,
  NPCDisposition,
  NPCRole,
} from '@/lib/schemas/campaign';

import {
  NPC_DISPOSITION_OPTIONS,
  NPC_ROLE_OPTIONS,
  type NPCStatusOption,
} from './npc-card-sections-constants';

interface BasicInfoSectionProps {
  localNPC: CampaignNPC;
  statusOptions: NPCStatusOption[];
  handleTextChange: (field: keyof CampaignNPC, value: string) => void;
  handleBlur: () => void;
  handleStatusChange: (value: CampaignNPC['status']) => void;
  handleDispositionChange: (value: NPCDisposition) => void;
}

export function NPCBasicInfoSection({
  localNPC,
  statusOptions,
  handleTextChange,
  handleBlur,
  handleStatusChange,
  handleDispositionChange,
}: BasicInfoSectionProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium">
            <User className="h-3.5 w-3.5 text-blue-500" />
            Name
          </Label>
          <Input
            value={localNPC.name}
            onChange={e => handleTextChange('name', e.target.value)}
            onBlur={handleBlur}
            placeholder="Character name..."
          />
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium">
            <Shield className="h-3.5 w-3.5 text-purple-500" />
            Title / Role
          </Label>
          <Input
            value={localNPC.titleRole || ''}
            onChange={e => handleTextChange('titleRole', e.target.value)}
            onBlur={handleBlur}
            placeholder="The Merchant Prince, Village Elder..."
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium">
            <Sparkles className="h-3.5 w-3.5 text-green-500" />
            Status
          </Label>
          <Select
            value={localNPC.status}
            onValueChange={value =>
              handleStatusChange(value as CampaignNPC['status'])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium">
            <Users className="h-3.5 w-3.5 text-cyan-500" />
            Faction / Group
          </Label>
          <Input
            value={localNPC.faction}
            onChange={e => handleTextChange('faction', e.target.value)}
            onBlur={handleBlur}
            placeholder="Guild, kingdom, organization..."
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium">
            <Heart className="h-3.5 w-3.5 text-rose-500" />
            Disposition Toward Party
          </Label>
          <Select
            value={localNPC.disposition ?? 'neutral'}
            onValueChange={value =>
              handleDispositionChange(value as NPCDisposition)
            }
          >
            <SelectTrigger>
              <SelectValue>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      NPC_DISPOSITION_OPTIONS.find(
                        d => d.value === (localNPC.disposition ?? 'neutral')
                      )?.color.split(' ')[0] ?? 'bg-gray-500/20'
                    }`}
                  />
                  <span>
                    {NPC_DISPOSITION_OPTIONS.find(
                      d => d.value === (localNPC.disposition ?? 'neutral')
                    )?.label ?? 'Neutral'}
                  </span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {NPC_DISPOSITION_OPTIONS.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${opt.color.split(' ')[0]}`}
                    />
                    <span>{opt.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

interface DescriptionFieldsSectionProps {
  localNPC: CampaignNPC;
  handleTextChange: (field: keyof CampaignNPC, value: string) => void;
  handleBlur: () => void;
}

export function NPCDescriptionFieldsSection({
  localNPC,
  handleTextChange,
  handleBlur,
}: DescriptionFieldsSectionProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-sm font-medium">
          <FileText className="h-3.5 w-3.5 text-slate-500" />
          Description
        </Label>
        <Textarea
          value={localNPC.description}
          onChange={e => handleTextChange('description', e.target.value)}
          onBlur={handleBlur}
          placeholder="Physical appearance, mannerisms..."
          rows={2}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-sm font-medium">
          <Heart className="h-3.5 w-3.5 text-red-500" />
          Motive — What does this NPC want?
        </Label>
        <Textarea
          value={localNPC.motivation}
          onChange={e => handleTextChange('motivation', e.target.value)}
          onBlur={handleBlur}
          placeholder="What drives them? What do they want?"
          rows={2}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-sm font-medium">
          <Brain className="h-3.5 w-3.5 text-pink-500" />
          Personality
        </Label>
        <Textarea
          value={localNPC.personality}
          onChange={e => handleTextChange('personality', e.target.value)}
          onBlur={handleBlur}
          placeholder="How do they act? What quirks do they have?"
          rows={2}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-sm font-medium">
          <Scroll className="h-3.5 w-3.5 text-amber-500" />
          Background / History
        </Label>
        <Textarea
          value={localNPC.backgroundHistory}
          onChange={e => handleTextChange('backgroundHistory', e.target.value)}
          onBlur={handleBlur}
          placeholder="Their backstory and history..."
          rows={2}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-sm font-medium">
          <Key className="h-3.5 w-3.5 text-amber-600" />
          Secrets (GM Only)
        </Label>
        <Textarea
          value={localNPC.secrets}
          onChange={e => handleTextChange('secrets', e.target.value)}
          onBlur={handleBlur}
          placeholder="Hidden information players don't know..."
          rows={2}
        />
      </div>
    </div>
  );
}

interface NotesSectionProps {
  localNPC: CampaignNPC;
  handleTextChange: (field: keyof CampaignNPC, value: string) => void;
  handleBlur: () => void;
}

export function NPCNotesSection({
  localNPC,
  handleTextChange,
  handleBlur,
}: NotesSectionProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">Additional Notes</Label>
      <Textarea
        value={localNPC.notes}
        onChange={e => handleTextChange('notes', e.target.value)}
        onBlur={handleBlur}
        placeholder="Additional notes..."
        rows={2}
      />
    </div>
  );
}

interface NPCRoleSectionProps {
  localNPC: CampaignNPC;
  handleRoleChange: (value: NPCRole) => void;
}

export function NPCRoleSection({
  localNPC,
  handleRoleChange,
}: NPCRoleSectionProps) {
  const currentRole = NPC_ROLE_OPTIONS.find(
    r => r.value === (localNPC.role ?? 'neutral')
  );

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-xs">
        <Users className="h-3 w-3 text-indigo-500" />
        Party Relationship
      </Label>
      <Select
        value={localNPC.role ?? 'neutral'}
        onValueChange={value => handleRoleChange(value as NPCRole)}
      >
        <SelectTrigger>
          <SelectValue>
            <div className="flex items-center gap-2">
              {currentRole?.icon}
              <span>{currentRole?.label ?? 'Neutral'}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {NPC_ROLE_OPTIONS.map(opt => (
            <SelectItem key={opt.value} value={opt.value}>
              <div className="flex items-center gap-2">
                {opt.icon}
                <span>{opt.label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
