import { Gem, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { type CustomEquipment, CustomSlotEditor } from '../custom-slot-editor';

interface CustomEquipmentSlotSectionProps {
  slots: CustomEquipment[];
  onAdd: () => void;
  onUpdate: (id: string, equipment: CustomEquipment) => void;
  onDelete: (id: string) => void;
  hideTitle?: boolean;
  studio?: boolean;
}

export function CustomEquipmentSlotSection({
  slots,
  onAdd,
  onUpdate,
  onDelete,
  hideTitle = false,
  studio = false,
}: CustomEquipmentSlotSectionProps) {
  const addButton = (
    <Button
      variant={studio ? 'outline' : 'outline'}
      size="sm"
      className={cn(studio && 'h-7 text-xs')}
      onClick={onAdd}
    >
      <Plus className="mr-1 size-3.5" />
      {studio && slots.length === 0 ? 'Add item' : 'Add slot'}
    </Button>
  );

  const slotsList = (
    <div className={cn(studio ? 'equipment-custom-slots-studio' : 'space-y-4')}>
      {slots.map(slot => (
        <CustomSlotEditor
          key={slot.id}
          equipment={slot}
          onUpdate={eq => onUpdate(slot.id, eq)}
          onDelete={() => onDelete(slot.id)}
          studio={studio}
        />
      ))}
    </div>
  );

  const emptyState = studio ? (
    <div className="equipment-custom-empty-studio">
      <p className="equipment-custom-empty-copy">
        Rings, necklaces, cloaks, and other worn charms.
      </p>
      {addButton}
    </div>
  ) : (
    <div className="py-8 text-center">
      <p className="text-muted-foreground mb-2">No custom equipment yet</p>
      <Button variant="outline" onClick={onAdd}>
        <Plus className="mr-1 h-4 w-4" />
        Add Your First Custom Slot
      </Button>
    </div>
  );

  const body =
    slots.length === 0 ? (
      emptyState
    ) : (
      <>
        {slotsList}
        <div
          className={cn('flex', studio ? 'justify-start' : 'justify-center')}
        >
          {addButton}
        </div>
      </>
    );

  if (hideTitle) {
    if (studio) {
      return (
        <div className="equipment-slot-studio flex min-h-0 flex-1 flex-col gap-1.5">
          {body}
        </div>
      );
    }
    return <div className="flex min-h-0 flex-1 flex-col space-y-4">{body}</div>;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2 text-lg font-semibold">
            <Gem className="h-5 w-5" /> Custom Equipment
          </span>
          {slots.length > 0 && (
            <Badge variant="secondary">{slots.length}</Badge>
          )}
        </div>
        {addButton}
      </div>
      <p className="text-muted-foreground text-xs">
        Rings, necklaces, cloaks, and other custom gear
      </p>
      {body}
    </div>
  );
}
