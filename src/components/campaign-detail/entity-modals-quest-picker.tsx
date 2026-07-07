/**
 * Entity picker modals — Quest picker.
 *
 * Select an existing quest or create a new one (with type). Supports single-
 * and multi-select via the shared `useEntityPickerState` hook.
 */
import { ChevronRight, Scroll, Search } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { CampaignQuest } from '@/lib/schemas/campaign';

import {
  QUEST_STATUS_OPTIONS,
  QUEST_TYPE_OPTIONS,
} from './entity-modals-constants';
import {
  excludeSelected,
  filterByTitle,
  useEntityPickerState,
} from './use-entity-picker-state';

interface QuestPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quests: CampaignQuest[];
  selectedQuestIds: string[];
  onSelectQuest: (questId: string) => void;
  onCreateQuest: (
    title: string,
    type: CampaignQuest['type']
  ) => Promise<string>;
  title?: string;
  description?: string;
  multiSelect?: boolean;
  onSelectMultiple?: (questIds: string[]) => void;
}

export function QuestPickerModal({
  open,
  onOpenChange,
  quests,
  selectedQuestIds,
  onSelectQuest,
  onCreateQuest,
  title = 'Add Quest',
  description = 'Select an existing quest or create a new one',
  multiSelect = false,
  onSelectMultiple,
}: QuestPickerModalProps) {
  const {
    searchQuery,
    setSearchQuery,
    newName,
    setNewName,
    newType,
    setNewType,
    selectedIds,
    isCreating,
    handleClose,
    handleToggleSelection,
    handleConfirmMultiple,
    createAndAdd,
  } = useEntityPickerState<CampaignQuest['type']>({
    multiSelect,
    onSelectSingle: onSelectQuest,
    onSelectMultiple,
    onClose: () => onOpenChange(false),
    defaultType: 'side',
  });

  const availableQuests = excludeSelected(
    filterByTitle(quests, searchQuery),
    selectedQuestIds
  );

  const handleCreateAndAdd = () =>
    createAndAdd(() => onCreateQuest(newName.trim(), newType ?? 'side'));

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scroll className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="select" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="select">Select Existing</TabsTrigger>
            <TabsTrigger value="create">Create New</TabsTrigger>
          </TabsList>

          <TabsContent value="select" className="space-y-4">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search quests..."
                className="pl-10"
              />
            </div>

            <ScrollArea className="h-[200px] rounded-md border p-2">
              {availableQuests.length === 0 ? (
                <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
                  {quests.length === 0
                    ? 'No quests created yet'
                    : 'No matching quests'}
                </div>
              ) : (
                <div className="space-y-2">
                  {availableQuests.map(quest => {
                    const statusInfo = QUEST_STATUS_OPTIONS.find(
                      s => s.value === quest.status
                    );
                    const isSelected =
                      multiSelect && selectedIds.includes(quest.id);

                    return (
                      <button
                        key={quest.id}
                        type="button"
                        onClick={() => handleToggleSelection(quest.id)}
                        className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors ${
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted'
                        }`}
                      >
                        <Scroll className="h-5 w-5 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium">{quest.title}</div>
                          <div className="text-sm capitalize opacity-80">
                            {quest.type}
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-xs ${statusInfo?.color ?? ''}`}
                        >
                          {quest.status}
                        </Badge>
                        {!multiSelect && (
                          <ChevronRight className="h-4 w-4 opacity-50" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </ScrollArea>

            {multiSelect && selectedIds.length > 0 && (
              <div className="flex justify-end">
                <Button onClick={handleConfirmMultiple}>
                  Add {selectedIds.length} Quest
                  {selectedIds.length > 1 ? 's' : ''}
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="create" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Quest Title</Label>
                <Input
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Enter quest title..."
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={newType}
                  onValueChange={v => setNewType(v as CampaignQuest['type'])}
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
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleCreateAndAdd}
                disabled={!newName.trim() || isCreating}
              >
                {isCreating ? 'Creating...' : 'Create & Add'}
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
