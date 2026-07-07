/**
 * Quest card sections — editable fields.
 *
 * Basic info (title/type/status/priority/description), objectives checklist,
 * rewards badge list, story (foreshadowing + consequences), and notes.
 */
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Eye,
  Gift,
  Plus,
  Scroll,
  X,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import type { CampaignQuest } from '@/lib/schemas/campaign';

import {
  QUEST_PRIORITY_OPTIONS,
  QUEST_STATUS_OPTIONS,
  QUEST_TYPE_OPTIONS,
} from './quest-card-sections-constants';

interface QuestBasicInfoSectionProps {
  quest: CampaignQuest;
  onTextChange: <K extends keyof CampaignQuest>(
    field: K,
    value: CampaignQuest[K]
  ) => void;
  onBlur: () => void;
  onTypeChange: (value: CampaignQuest['type']) => void;
  onStatusChange: (value: CampaignQuest['status']) => void;
  onPriorityChange: (value: CampaignQuest['priority']) => void;
}

export function QuestBasicInfoSection({
  quest,
  onTextChange,
  onBlur,
  onTypeChange,
  onStatusChange,
  onPriorityChange,
}: QuestBasicInfoSectionProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium">
            <Scroll className="h-3.5 w-3.5 text-amber-500" />
            Title
          </Label>
          <Input
            value={quest.title}
            onChange={e => onTextChange('title', e.target.value)}
            onBlur={onBlur}
            placeholder="Quest title..."
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Type</Label>
            <Select
              value={quest.type}
              onValueChange={v => onTypeChange(v as CampaignQuest['type'])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QUEST_TYPE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Status</Label>
            <Select
              value={quest.status}
              onValueChange={v => onStatusChange(v as CampaignQuest['status'])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QUEST_STATUS_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <span
                      className={`flex items-center gap-1.5 ${option.color}`}
                    >
                      <option.icon className="h-3 w-3" />
                      {option.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Priority</Label>
            <Select
              value={quest.priority}
              onValueChange={v =>
                onPriorityChange(v as CampaignQuest['priority'])
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QUEST_PRIORITY_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className={option.color}>{option.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Description</Label>
        <Textarea
          value={quest.description}
          onChange={e => onTextChange('description', e.target.value)}
          onBlur={onBlur}
          placeholder="What is this quest about?"
          rows={3}
        />
      </div>
    </div>
  );
}

interface QuestObjectivesSectionProps {
  objectives: CampaignQuest['objectives'];
  completedCount: number;
  totalCount: number;
  newObjective: string;
  onNewObjectiveChange: (value: string) => void;
  onAddObjective: () => void;
  onToggleObjective: (id: string) => void;
  onRemoveObjective: (id: string) => void;
}

export function QuestObjectivesSection({
  objectives,
  completedCount,
  totalCount,
  newObjective,
  onNewObjectiveChange,
  onAddObjective,
  onToggleObjective,
  onRemoveObjective,
}: QuestObjectivesSectionProps) {
  return (
    <div className="space-y-4">
      <Label className="flex items-center gap-2 text-sm font-medium">
        <CheckCircle2 className="h-4 w-4 text-green-500" />
        Objectives ({completedCount}/{totalCount})
      </Label>
      {objectives.length === 0 ? (
        <div className="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-sm">
          No objectives added yet
        </div>
      ) : (
        <div className="space-y-2">
          {objectives.map(obj => (
            <div
              key={obj.id}
              className="bg-muted/30 flex items-center gap-3 rounded-lg p-3"
            >
              <button
                type="button"
                onClick={() => onToggleObjective(obj.id)}
                className="flex-shrink-0"
              >
                {obj.completed ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <Circle className="text-muted-foreground h-5 w-5" />
                )}
              </button>
              <span
                className={
                  obj.completed ? 'text-muted-foreground line-through' : ''
                }
              >
                {obj.text}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive ml-auto h-7 w-7"
                onClick={() => onRemoveObjective(obj.id)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Input
          value={newObjective}
          onChange={e => onNewObjectiveChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onAddObjective();
            }
          }}
          placeholder="Add objective..."
          className="flex-1"
        />
        <Button variant="outline" size="icon" onClick={onAddObjective}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

interface QuestRewardsSectionProps {
  rewards: string[];
  newReward: string;
  onNewRewardChange: (value: string) => void;
  onAddReward: () => void;
  onRemoveReward: (reward: string) => void;
}

export function QuestRewardsSection({
  rewards,
  newReward,
  onNewRewardChange,
  onAddReward,
  onRemoveReward,
}: QuestRewardsSectionProps) {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-xs">
        <Gift className="h-3 w-3 text-yellow-500" />
        Rewards
      </Label>
      <div className="flex flex-wrap gap-2">
        {rewards.length === 0 ? (
          <p className="text-muted-foreground text-xs">No rewards specified</p>
        ) : (
          rewards.map(reward => (
            <Badge key={reward} variant="secondary" className="gap-1">
              <Gift className="h-3 w-3" />
              {reward}
              <button
                type="button"
                onClick={() => onRemoveReward(reward)}
                className="hover:bg-muted ml-1 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))
        )}
      </div>
      <div className="flex gap-2">
        <Input
          value={newReward}
          onChange={e => onNewRewardChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onAddReward();
            }
          }}
          placeholder="Add reward..."
          className="flex-1"
        />
        <Button variant="outline" size="icon" onClick={onAddReward}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

interface QuestStorySectionProps {
  foreshadowing: string;
  consequences: string;
  onTextChange: <K extends keyof CampaignQuest>(
    field: K,
    value: CampaignQuest[K]
  ) => void;
  onBlur: () => void;
}

export function QuestStorySection({
  foreshadowing,
  consequences,
  onTextChange,
  onBlur,
}: QuestStorySectionProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-xs">
          <Eye className="h-3 w-3 text-purple-500" />
          Foreshadowing
        </Label>
        <Textarea
          value={foreshadowing}
          onChange={e => onTextChange('foreshadowing', e.target.value)}
          onBlur={onBlur}
          placeholder="Hints and clues to drop..."
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-xs">
          <AlertCircle className="h-3 w-3 text-orange-500" />
          Consequences
        </Label>
        <Textarea
          value={consequences}
          onChange={e => onTextChange('consequences', e.target.value)}
          onBlur={onBlur}
          placeholder="What happens if they fail or succeed..."
          rows={2}
        />
      </div>
    </div>
  );
}

interface QuestNotesSectionProps {
  notes: string;
  onTextChange: (field: string, value: string) => void;
  onBlur: () => void;
}

export function QuestNotesSection({
  notes,
  onTextChange,
  onBlur,
}: QuestNotesSectionProps) {
  return (
    <div className="space-y-2">
      <Label className="text-xs">Additional Notes</Label>
      <Textarea
        value={notes}
        onChange={e => onTextChange('notes', e.target.value)}
        onBlur={onBlur}
        placeholder="Additional notes..."
        rows={2}
      />
    </div>
  );
}
