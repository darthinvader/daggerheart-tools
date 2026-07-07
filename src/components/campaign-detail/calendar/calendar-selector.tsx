import {
  Download,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  calendarFromExport,
  exportCalendar,
  exportFullCalendar,
  importCalendarDefinition,
  importFullCalendar,
} from '@/lib/calendar/calendar-export';
import type { Calendar } from '@/lib/schemas/calendar';
import {
  DEFAULT_CALENDAR_COLOR,
  MAX_CALENDARS_PER_CAMPAIGN,
} from '@/lib/schemas/calendar';
import { generateId } from '@/lib/utils';

import { CalendarColorPicker } from './calendar-color-picker';

function triggerExportDownload(cal: Calendar, json: string): void {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cal.name.replace(/[^a-zA-Z0-9-_ ]/g, '')}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

interface CalendarSelectorProps {
  calendars: readonly Calendar[];
  activeCalendarId: string | undefined;
  onSwitch: (calendarId: string) => void;
  onCreate: (calendar: Calendar) => void;
  onDelete: (calendarId: string) => void;
  onRename: (calendarId: string, newName: string) => void;
  onSetColor: (calendarId: string, color: string) => void;
}

function CalendarRenameForm({
  renameValue,
  onRenameValueChange,
  onCommitRename,
}: {
  renameValue: string;
  onRenameValueChange: (value: string) => void;
  onCommitRename: () => void;
}) {
  return (
    <form
      className="flex flex-1 items-center gap-1 px-2 py-1"
      onSubmit={e => {
        e.preventDefault();
        onCommitRename();
      }}
    >
      <Input
        value={renameValue}
        onChange={e => onRenameValueChange(e.target.value)}
        maxLength={60}
        className="h-7 text-sm"
        autoFocus
        onBlur={onCommitRename}
        aria-label="Calendar name"
      />
    </form>
  );
}

function CalendarItemActions({
  cal,
  canDelete,
  onStartRename,
  onExportDefinition,
  onExportFull,
  onStartColorEdit,
  onDelete,
  onCloseParent,
}: {
  cal: Calendar;
  canDelete: boolean;
  onStartRename: (cal: Calendar, e: React.MouseEvent) => void;
  onExportDefinition: (cal: Calendar, e: React.MouseEvent) => void;
  onExportFull: (cal: Calendar, e: React.MouseEvent) => void;
  onStartColorEdit: (cal: Calendar, e: React.MouseEvent) => void;
  onDelete: (calId: string) => void;
  onCloseParent: () => void;
}) {
  const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={stopPropagation}
          aria-label={`${cal.name} options`}
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="start">
        <DropdownMenuItem onClick={e => onStartRename(cal, e)}>
          <Pencil className="mr-2 h-3.5 w-3.5" />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem onClick={e => onStartColorEdit(cal, e)}>
          <Palette className="mr-2 h-3.5 w-3.5" />
          Accent color
        </DropdownMenuItem>
        <DropdownMenuItem onClick={e => onExportDefinition(cal, e)}>
          <Download className="mr-2 h-3.5 w-3.5" />
          Export definition
        </DropdownMenuItem>
        <DropdownMenuItem onClick={e => onExportFull(cal, e)}>
          <Download className="mr-2 h-3.5 w-3.5" />
          Export with events
        </DropdownMenuItem>
        {canDelete ? (
          <DropdownMenuItem
            variant="destructive"
            onClick={e => {
              e.stopPropagation();
              onCloseParent();
              onDelete(cal.id);
            }}
          >
            <Trash2 className="mr-2 h-3.5 w-3.5" />
            Delete
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CalendarSelector({
  calendars,
  activeCalendarId,
  onSwitch,
  onCreate,
  onDelete,
  onRename,
  onSetColor,
}: CalendarSelectorProps) {
  const [open, setOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [colorDialogCal, setColorDialogCal] = useState<Calendar | null>(null);
  const [colorValue, setColorValue] = useState<string>(DEFAULT_CALENDAR_COLOR);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeCal = calendars.find(c => c.id === activeCalendarId);
  const activeName = activeCal?.name ?? 'Calendar';
  const atCapacity = calendars.length >= MAX_CALENDARS_PER_CAMPAIGN;
  const closeMenu = () => setOpen(false);

  const startRename = (cal: Calendar, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setRenamingId(cal.id);
    setRenameValue(cal.name);
  };

  const commitRename = () => {
    if (renamingId && renameValue.trim()) {
      onRename(renamingId, renameValue.trim());
    }
    setRenamingId(null);
    setRenameValue('');
  };

  const handleExportDefinition = (cal: Calendar, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    triggerExportDownload(cal, exportCalendar(cal));
    toast.success(`Exported "${cal.name}" definition`);
  };

  const handleExportFull = (cal: Calendar, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    triggerExportDownload(cal, exportFullCalendar(cal));
    toast.success(`Exported "${cal.name}" with events`);
  };

  const startColorEdit = (cal: Calendar, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setColorDialogCal(cal);
    setColorValue(cal.color);
    closeMenu();
  };

  const commitColor = () => {
    if (colorDialogCal) {
      onSetColor(colorDialogCal.id, colorValue);
      toast.success('Calendar color updated');
    }
    setColorDialogCal(null);
  };

  const handleNewCalendar = () => {
    if (!activeCal) return;
    onCreate({
      id: generateId(),
      name: `Calendar ${calendars.length + 1}`,
      color: DEFAULT_CALENDAR_COLOR,
      preset: activeCal.preset,
      definition: activeCal.definition,
      currentDay: 0,
      epochLabel: activeCal.epochLabel,
      eraName: activeCal.eraName,
      events: [],
      customCategories: [],
    });
    toast.success('New calendar created');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = reader.result as string;
      const fullResult = importFullCalendar(raw);
      if (fullResult.success) {
        onCreate(fullResult.data);
        toast.success(`Imported "${fullResult.data.name}" with events`);
        e.target.value = '';
        return;
      }

      const defResult = importCalendarDefinition(raw);
      if (defResult.success) {
        const cal = calendarFromExport(defResult.data);
        onCreate(cal);
        toast.success(`Imported "${cal.name}" definition`);
      } else {
        toast.error(
          defResult.success === false
            ? defResult.error
            : 'Import failed — invalid calendar file.'
        );
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" aria-label="Switch calendar">
            <span
              className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: activeCal?.color ?? DEFAULT_CALENDAR_COLOR,
              }}
              aria-hidden="true"
            />
            {activeName}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-72">
          <DropdownMenuLabel>Calendars</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup
            value={activeCalendarId}
            onValueChange={onSwitch}
          >
            {calendars.map(cal => (
              <div key={cal.id} className="flex items-center">
                {renamingId === cal.id ? (
                  <CalendarRenameForm
                    renameValue={renameValue}
                    onRenameValueChange={setRenameValue}
                    onCommitRename={commitRename}
                  />
                ) : (
                  <DropdownMenuRadioItem value={cal.id} className="flex-1">
                    <span
                      className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: cal.color }}
                      aria-hidden="true"
                    />
                    <span className="flex-1 truncate">{cal.name}</span>
                    <span className="text-muted-foreground ml-auto text-xs">
                      {cal.events.length}
                    </span>
                  </DropdownMenuRadioItem>
                )}

                <CalendarItemActions
                  cal={cal}
                  canDelete={calendars.length > 1}
                  onStartRename={startRename}
                  onExportDefinition={handleExportDefinition}
                  onExportFull={handleExportFull}
                  onStartColorEdit={startColorEdit}
                  onDelete={onDelete}
                  onCloseParent={closeMenu}
                />
              </div>
            ))}
          </DropdownMenuRadioGroup>

          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem disabled={atCapacity} onClick={handleNewCalendar}>
              <Plus className="mr-2 h-3.5 w-3.5" />
              New Calendar
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={atCapacity}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mr-2 h-3.5 w-3.5" />
              Import Calendar
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
        aria-hidden="true"
      />

      <Dialog
        open={colorDialogCal !== null}
        onOpenChange={o => {
          if (!o) setColorDialogCal(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              Accent color{colorDialogCal ? ` — ${colorDialogCal.name}` : ''}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label id="cal-accent-color">Pick a color</Label>
            <CalendarColorPicker
              value={colorValue}
              onChange={setColorValue}
              labelId="cal-accent-color"
            />
            <Button className="w-full" onClick={commitColor}>
              Save color
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
