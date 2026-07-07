import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  getCategoryColor,
  getCategoryLabel,
} from '@/lib/calendar/calendar-category-utils';
import type { CalendarDate } from '@/lib/calendar/calendar-engine';
import type { CalendarEvent, CustomCategory } from '@/lib/schemas/calendar';
import { MAX_EVENT_SPAN } from '@/lib/schemas/calendar';

import type { MoonPhaseInfo } from '../use-calendar-state';
import { MoonPhasesSection } from './calendar-moon-phases-section';

interface DayDetailPanelProps {
  dayIndex: number;
  date: CalendarDate;
  monthName: string;
  weekday: string;
  events: readonly CalendarEvent[];
  moonPhases: readonly MoonPhaseInfo[];
  customCategories: readonly CustomCategory[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onUpdateEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (eventId: string) => void;
  onClose: () => void;
}

type CategoryOption = { value: string; label: string };

const BUILTIN_CATEGORY_OPTIONS: CategoryOption[] = [
  { value: 'session', label: 'Session' },
  { value: 'holiday', label: 'Holiday' },
  { value: 'combat', label: 'Combat' },
  { value: 'travel', label: 'Travel' },
  { value: 'downtime', label: 'Downtime' },
  { value: 'custom', label: 'Custom' },
];

function formatEventSpan(event: CalendarEvent, viewingDay: number): string {
  const end = event.endDay ?? event.absoluteDay;
  if (end <= event.absoluteDay) return '';
  if (viewingDay > event.absoluteDay && viewingDay < end) {
    return 'Continues from earlier day';
  }
  return `${end - event.absoluteDay + 1} days`;
}

function EventCard({
  event,
  viewingDay,
  customCategories,
  onEdit,
  onDelete,
}: {
  event: CalendarEvent;
  viewingDay: number;
  customCategories: readonly CustomCategory[];
  onEdit: () => void;
  onDelete: () => void;
}) {
  const color = getCategoryColor(event.category, customCategories);
  const label = getCategoryLabel(event.category, customCategories);
  const spanLabel = formatEventSpan(event, viewingDay);

  return (
    <div
      className="flex items-start gap-2 rounded-md border p-2 text-sm"
      style={{ borderLeftWidth: 3, borderLeftColor: color }}
    >
      <div className="min-w-0 flex-1">
        <div className="font-medium">{event.title}</div>
        {event.description ? (
          <div className="text-muted-foreground mt-0.5 text-xs">
            {event.description}
          </div>
        ) : null}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium text-white"
            style={{ backgroundColor: color }}
          >
            {label}
          </span>
          {spanLabel ? (
            <span className="text-muted-foreground text-[10px]">
              {spanLabel}
            </span>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onEdit}
          aria-label={`Edit ${event.title}`}
        >
          <Pencil className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive h-7 w-7"
          onClick={onDelete}
          aria-label={`Delete ${event.title}`}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

function EventForm({
  title,
  description,
  category,
  multiDay,
  spanDays,
  editingId,
  categoryOptions,
  onTitleChange,
  onDescriptionChange,
  onCategoryChange,
  onMultiDayChange,
  onSpanDaysChange,
  onSubmit,
  onCancel,
}: {
  title: string;
  description: string;
  category: string;
  multiDay: boolean;
  spanDays: number;
  editingId: string | null;
  categoryOptions: CategoryOption[];
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onMultiDayChange: (value: boolean) => void;
  onSpanDaysChange: (value: number) => void;
  onSubmit: (e: FormEvent) => void;
  onCancel: () => void;
}) {
  const submitLabel = editingId ? 'Update' : 'Add';

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <Input
        placeholder="Event title"
        value={title}
        onChange={e => onTitleChange(e.target.value)}
        maxLength={200}
        required
        autoFocus
        aria-label="Event title"
      />
      <Textarea
        placeholder="Description (optional)"
        value={description}
        onChange={e => onDescriptionChange(e.target.value)}
        maxLength={2000}
        rows={2}
        aria-label="Event description"
      />
      <Select value={category} onValueChange={onCategoryChange}>
        <SelectTrigger aria-label="Event category">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {categoryOptions.map(opt => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
        <Label htmlFor="multi-day" className="text-sm font-normal">
          Multi-day event
        </Label>
        <Switch
          id="multi-day"
          checked={multiDay}
          onCheckedChange={onMultiDayChange}
        />
      </div>
      {multiDay ? (
        <div>
          <Label htmlFor="span-days" className="text-xs">
            Duration (days)
          </Label>
          <Input
            id="span-days"
            type="number"
            min={2}
            max={MAX_EVENT_SPAN + 1}
            value={spanDays}
            onChange={e => onSpanDaysChange(Number(e.target.value))}
            className="mt-1"
            aria-label="Event duration in days"
          />
        </div>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          {submitLabel}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function useEventForm(
  dayIndex: number,
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void,
  onUpdateEvent: (event: CalendarEvent) => void
) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [eventStartDay, setEventStartDay] = useState(dayIndex);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('custom');
  const [multiDay, setMultiDay] = useState(false);
  const [spanDays, setSpanDays] = useState(2);

  const resetForm = useCallback(() => {
    setTitle('');
    setDescription('');
    setCategory('custom');
    setMultiDay(false);
    setSpanDays(2);
    setEventStartDay(dayIndex);
    setAdding(false);
    setEditingId(null);
  }, [dayIndex]);

  const buildEndDay = useCallback((): number | undefined => {
    if (!multiDay) return undefined;
    const clamped = Math.min(Math.max(spanDays, 2), MAX_EVENT_SPAN + 1);
    return eventStartDay + clamped - 1;
  }, [eventStartDay, multiDay, spanDays]);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (!title.trim()) return;

      const payload = {
        absoluteDay: eventStartDay,
        endDay: buildEndDay(),
        title: title.trim(),
        description: description.trim(),
        category,
      };

      if (editingId) {
        onUpdateEvent({ id: editingId, ...payload });
      } else {
        onAddEvent(payload);
      }

      resetForm();
    },
    [
      eventStartDay,
      title,
      description,
      category,
      editingId,
      buildEndDay,
      onAddEvent,
      onUpdateEvent,
      resetForm,
    ]
  );

  const startEditing = useCallback((event: CalendarEvent) => {
    setEditingId(event.id);
    setEventStartDay(event.absoluteDay);
    setTitle(event.title);
    setDescription(event.description);
    setCategory(event.category);
    const end = event.endDay ?? event.absoluteDay;
    const isMulti = end > event.absoluteDay;
    setMultiDay(isMulti);
    setSpanDays(isMulti ? end - event.absoluteDay + 1 : 2);
    setAdding(true);
  }, []);

  const startAdding = useCallback(() => setAdding(true), []);

  return {
    adding,
    editingId,
    title,
    description,
    category,
    multiDay,
    spanDays,
    setTitle,
    setDescription,
    setCategory,
    setMultiDay,
    setSpanDays,
    resetForm,
    handleSubmit,
    startEditing,
    startAdding,
  };
}

export function DayDetailPanel({
  dayIndex,
  date,
  monthName,
  weekday,
  events,
  moonPhases,
  customCategories,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onClose,
}: DayDetailPanelProps) {
  const categoryOptions = useMemo(() => {
    const custom = customCategories.map(c => ({ value: c.id, label: c.name }));
    return [...BUILTIN_CATEGORY_OPTIONS, ...custom];
  }, [customCategories]);

  const {
    adding,
    editingId,
    title,
    description,
    category,
    multiDay,
    spanDays,
    setTitle,
    setDescription,
    setCategory,
    setMultiDay,
    setSpanDays,
    resetForm,
    handleSubmit,
    startEditing,
    startAdding,
  } = useEventForm(dayIndex, onAddEvent, onUpdateEvent);

  return (
    <Card className="calendar-day-panel h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
        <div>
          <CardTitle className="text-base">
            {weekday}, {monthName} {date.dayOfMonth + 1}
          </CardTitle>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {events.length} event{events.length === 1 ? '' : 's'}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          aria-label="Close day details"
        >
          ✕
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <MoonPhasesSection moonPhases={moonPhases} />

        {events.length === 0 && !adding ? (
          <p className="text-muted-foreground text-sm">
            No events on this day.
          </p>
        ) : (
          <div className="space-y-2">
            {events.map(event => (
              <EventCard
                key={event.id}
                event={event}
                viewingDay={dayIndex}
                customCategories={customCategories}
                onEdit={() => startEditing(event)}
                onDelete={() => onDeleteEvent(event.id)}
              />
            ))}
          </div>
        )}

        {adding ? (
          <EventForm
            title={title}
            description={description}
            category={category}
            multiDay={multiDay}
            spanDays={spanDays}
            editingId={editingId}
            categoryOptions={categoryOptions}
            onTitleChange={setTitle}
            onDescriptionChange={setDescription}
            onCategoryChange={setCategory}
            onMultiDayChange={setMultiDay}
            onSpanDaysChange={setSpanDays}
            onSubmit={handleSubmit}
            onCancel={resetForm}
          />
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={startAdding}
            className="w-full"
          >
            <Plus className="mr-1 h-3 w-3" />
            Add Event
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
