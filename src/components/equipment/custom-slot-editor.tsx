import { GripVertical, Trash2 } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { DynamicIcon } from '@/components/shared/dynamic-icon';
import { FeaturesEditor } from '@/components/shared/features-editor/features-editor';
import { TextField } from '@/components/shared/form-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { EquipmentSlotIcons } from '@/lib/icons';
import { cn } from '@/lib/utils';
import { getSlotIcon } from './constants';
import { SlotTypeSelector } from './slot-type-selector';

/** Represents a custom equipment slot created by the user */
export interface CustomEquipment {
  id: string;
  name: string;
  slotName: string;
  slotIconKey: string;
  description: string;
  features: Array<{ name: string; description: string }>;
  activated?: boolean;
}

interface CustomSlotEditorProps {
  equipment: CustomEquipment;
  onUpdate: (equipment: CustomEquipment) => void;
  onDelete: () => void;
  studio?: boolean;
}

/**
 * Editor for a single custom equipment slot.
 * Allows customizing slot type, name, description, and features.
 */
export function CustomSlotEditor({
  equipment,
  onUpdate,
  onDelete,
  studio = false,
}: CustomSlotEditorProps) {
  const update = <K extends keyof CustomEquipment>(
    key: K,
    value: CustomEquipment[K]
  ) => {
    onUpdate({ ...equipment, [key]: value });
  };

  return (
    <div
      className={cn(
        'relative rounded-lg border border-dashed',
        studio
          ? 'equipment-custom-slot-studio border-primary/25 bg-primary/5 p-3'
          : 'border-primary/20 from-primary/5 border-2 bg-gradient-to-br to-transparent p-4'
      )}
    >
      {!studio ? <DragHandle /> : null}

      <Header
        equipment={equipment}
        onSlotChange={(slotName, slotIconKey) =>
          onUpdate({ ...equipment, slotName, slotIconKey })
        }
        onDelete={onDelete}
        studio={studio}
      />

      <div className={cn(studio ? 'space-y-2' : 'space-y-3')}>
        <TextField
          label="Item Name"
          id={`name-${equipment.id}`}
          value={equipment.name}
          onChange={v => update('name', v)}
          placeholder="Name your equipment..."
        />

        <div className="space-y-1.5">
          <span className="text-xs font-medium">Description</span>
          <Textarea
            id={`desc-${equipment.id}`}
            value={equipment.description}
            onChange={e => update('description', e.target.value)}
            placeholder="Describe its appearance, origin, or lore..."
            className={cn('resize-none', studio ? 'min-h-12' : 'min-h-15')}
          />
        </div>

        <FeaturesEditor
          features={equipment.features}
          onChange={features => update('features', features)}
        />
      </div>

      {!studio ? <Preview equipment={equipment} /> : null}
    </div>
  );
}

function DragHandle() {
  return (
    <div className="text-muted-foreground absolute top-3 -left-2 cursor-grab opacity-50">
      <GripVertical className="h-4 w-4" />
    </div>
  );
}

interface HeaderProps {
  equipment: CustomEquipment;
  onSlotChange: (slotName: string, slotIconKey: string) => void;
  onDelete: () => void;
  studio?: boolean;
}

function Header({ equipment, onSlotChange, onDelete, studio }: HeaderProps) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-3',
        studio ? 'mb-2' : 'mb-4'
      )}
    >
      <SlotTypeSelector
        slotName={equipment.slotName}
        slotIconKey={equipment.slotIconKey}
        onSlotChange={onSlotChange}
      />
      <Button
        variant="ghost"
        size="icon"
        onClick={onDelete}
        className="text-destructive hover:bg-destructive/10 h-8 w-8"
        aria-label="Delete slot"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

function Preview({ equipment }: { equipment: CustomEquipment }) {
  if (!equipment.name) return null;

  const filledFeatures = equipment.features.filter(f => f.name);
  const displaySlotName =
    equipment.slotName === 'Custom' ? 'Custom Slot' : equipment.slotName;
  const icon = getSlotIcon(
    equipment.slotIconKey as keyof typeof EquipmentSlotIcons
  );

  return (
    <div className="bg-card mt-4 rounded border p-3">
      <div className="mb-1 flex items-center gap-2">
        <DynamicIcon icon={icon} className="h-5 w-5" />
        <span className="font-semibold">{equipment.name}</span>
        <Badge variant="outline" className="text-[10px]">
          {displaySlotName}
        </Badge>
      </div>
      {equipment.description && (
        <p className="text-muted-foreground text-xs italic">
          {equipment.description}
        </p>
      )}
      {filledFeatures.length > 0 && (
        <div className="mt-2 space-y-2">
          {filledFeatures.map((f, i) => (
            <div key={i} className="bg-muted/50 rounded border p-2">
              <div className="flex items-center gap-1">
                <Badge
                  variant="secondary"
                  className="flex items-center gap-1 text-[10px]"
                >
                  <Sparkles className="h-3 w-3" /> {f.name}
                </Badge>
              </div>
              {f.description && (
                <p className="text-muted-foreground mt-1 text-xs">
                  {f.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
