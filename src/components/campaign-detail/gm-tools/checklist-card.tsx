import { Flag, Plus, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { generateId } from '@/lib/utils';

import type { ChecklistItem } from './types';

interface ChecklistCardProps {
  checklistItems: ChecklistItem[];
  newChecklistItem: string;
  onNewChecklistItemChange: (value: string) => void;
  onChecklistChange: (items: ChecklistItem[]) => void;
}

export function ChecklistCard({
  checklistItems,
  newChecklistItem,
  onNewChecklistItemChange,
  onChecklistChange,
}: ChecklistCardProps) {
  const addChecklistItem = () => {
    if (!newChecklistItem.trim()) return;
    onChecklistChange([
      {
        id: generateId(),
        text: newChecklistItem.trim(),
        checked: false,
      },
      ...checklistItems,
    ]);
    onNewChecklistItemChange('');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Flag className="h-4 w-4 text-green-500" />
          Session Prep Checklist
        </CardTitle>
        <CardDescription>
          Don't forget before the session starts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="mb-2 flex gap-2 border-b pb-2">
            <Input
              aria-label="New checklist item"
              placeholder="Add new item..."
              value={newChecklistItem}
              onChange={e => onNewChecklistItemChange(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  addChecklistItem();
                }
              }}
              className="text-sm"
            />
            <Button size="sm" variant="outline" onClick={addChecklistItem}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {checklistItems.map(item => (
            <div key={item.id} className="group flex items-center gap-2">
              <label className="flex flex-1 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="rounded"
                  checked={item.checked}
                  onChange={e => {
                    onChecklistChange(
                      checklistItems.map(i =>
                        i.id === item.id
                          ? { ...i, checked: e.target.checked }
                          : i
                      )
                    );
                  }}
                />
                <span
                  className={
                    item.checked ? 'text-muted-foreground line-through' : ''
                  }
                >
                  {item.text}
                </span>
              </label>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={() => {
                  onChecklistChange(
                    checklistItems.filter(i => i.id !== item.id)
                  );
                }}
              >
                <Trash2 className="text-destructive h-3 w-3" />
              </Button>
            </div>
          ))}
          {checklistItems.length === 0 && (
            <p className="text-muted-foreground text-sm italic">
              No items yet. Add your first checklist item above.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
