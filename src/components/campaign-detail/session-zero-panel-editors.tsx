/**
 * Session Zero panel — list-style editors.
 *
 * TableAgreementsEditor, CharacterConnectionsEditor, WorldbuildingNotesEditor.
 * Split from session-zero-panel.tsx so each editor is a small, scannable bite.
 */
import { ChevronRight, Link2, Plus, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  type CharacterConnection,
  CONNECTION_TYPE_OPTIONS,
  generateSessionZeroItemId,
  SUGGESTED_TABLE_AGREEMENTS,
  TABLE_AGREEMENT_CATEGORIES,
  type TableAgreement,
  type WorldbuildingNote,
} from '@/lib/schemas/session-zero';

// ─────────────────────────────────────────────────────────────────────────────
// Table Agreements Editor
// ─────────────────────────────────────────────────────────────────────────────

export function TableAgreementsEditor({
  agreements,
  onChange,
}: {
  agreements: TableAgreement[];
  onChange: (agreements: TableAgreement[]) => void;
}) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [newAgreement, setNewAgreement] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<TableAgreement['category']>('other');

  const addAgreement = useCallback(
    (text: string, category: TableAgreement['category'] = 'other') => {
      if (!text.trim()) return;
      const agreement: TableAgreement = {
        id: generateSessionZeroItemId('agreement'),
        category,
        agreement: text.trim(),
        isAgreed: false,
        notes: '',
      };
      onChange([...agreements, agreement]);
      setNewAgreement('');
    },
    [agreements, onChange]
  );

  const toggleAgreement = useCallback(
    (id: string) => {
      onChange(
        agreements.map(a => (a.id === id ? { ...a, isAgreed: !a.isAgreed } : a))
      );
    },
    [agreements, onChange]
  );

  const removeAgreement = useCallback(
    (id: string) => {
      onChange(agreements.filter(a => a.id !== id));
    },
    [agreements, onChange]
  );

  const groupedAgreements = useMemo(() => {
    const groups: Record<string, TableAgreement[]> = {};
    agreements.forEach(a => {
      if (!groups[a.category]) groups[a.category] = [];
      groups[a.category].push(a);
    });
    return groups;
  }, [agreements]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Select
          value={selectedCategory}
          onValueChange={v =>
            setSelectedCategory(v as TableAgreement['category'])
          }
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {TABLE_AGREEMENT_CATEGORIES.map(cat => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          value={newAgreement}
          onChange={e => setNewAgreement(e.target.value)}
          placeholder="Add a table agreement..."
          onKeyDown={e =>
            e.key === 'Enter' && addAgreement(newAgreement, selectedCategory)
          }
          className="flex-1"
        />
        <Button
          type="button"
          onClick={() => addAgreement(newAgreement, selectedCategory)}
          disabled={!newAgreement.trim()}
        >
          <Plus className="mr-1 h-4 w-4" />
          Add
        </Button>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setShowSuggestions(!showSuggestions)}
      >
        {showSuggestions ? 'Hide' : 'Show'} Suggestions
      </Button>

      {showSuggestions && (
        <div className="bg-muted/50 space-y-2 rounded-lg p-3">
          {SUGGESTED_TABLE_AGREEMENTS.map(group => (
            <div key={group.category}>
              <p className="text-muted-foreground mb-1 text-xs font-medium uppercase">
                {TABLE_AGREEMENT_CATEGORIES.find(
                  c => c.value === group.category
                )?.label ?? group.category}
              </p>
              <div className="flex flex-wrap gap-1">
                {group.agreements.map(suggestion => (
                  <Button
                    key={suggestion}
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-auto py-1 text-xs"
                    onClick={() =>
                      addAgreement(
                        suggestion,
                        group.category as TableAgreement['category']
                      )
                    }
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {Object.entries(groupedAgreements).map(([category, items]) => (
          <div key={category}>
            <p className="text-muted-foreground mb-1 text-xs font-medium uppercase">
              {TABLE_AGREEMENT_CATEGORIES.find(c => c.value === category)
                ?.label ?? category}
            </p>
            <div className="space-y-1">
              {items.map(agreement => (
                <div
                  key={agreement.id}
                  className="flex items-center gap-2 rounded border p-2"
                >
                  <Checkbox
                    checked={agreement.isAgreed}
                    onCheckedChange={() => toggleAgreement(agreement.id)}
                  />
                  <span
                    className={`flex-1 text-sm ${agreement.isAgreed ? 'text-green-700 dark:text-green-400' : ''}`}
                  >
                    {agreement.agreement}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => removeAgreement(agreement.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
        {agreements.length === 0 && (
          <p className="text-muted-foreground text-sm italic">
            No agreements yet. Add agreements about scheduling, communication,
            and gameplay.
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Character Connections Editor
// ─────────────────────────────────────────────────────────────────────────────

export function CharacterConnectionsEditor({
  connections,
  onChange,
}: {
  connections: CharacterConnection[];
  onChange: (connections: CharacterConnection[]) => void;
}) {
  const [newConnection, setNewConnection] = useState({
    from: '',
    to: '',
    type: 'other' as CharacterConnection['connectionType'],
    description: '',
  });

  const addConnection = useCallback(() => {
    if (!newConnection.from.trim() || !newConnection.to.trim()) return;
    const connection: CharacterConnection = {
      id: generateSessionZeroItemId('connection'),
      fromCharacterName: newConnection.from.trim(),
      toCharacterName: newConnection.to.trim(),
      connectionType: newConnection.type,
      description: newConnection.description.trim(),
      isReciprocal: true,
      notes: '',
    };
    onChange([...connections, connection]);
    setNewConnection({ from: '', to: '', type: 'other', description: '' });
  }, [newConnection, connections, onChange]);

  const removeConnection = useCallback(
    (id: string) => {
      onChange(connections.filter(c => c.id !== id));
    },
    [connections, onChange]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-lg border p-3 sm:grid-cols-2">
        <Input
          value={newConnection.from}
          onChange={e =>
            setNewConnection(prev => ({ ...prev, from: e.target.value }))
          }
          placeholder="Character 1 name"
        />
        <Input
          value={newConnection.to}
          onChange={e =>
            setNewConnection(prev => ({ ...prev, to: e.target.value }))
          }
          placeholder="Character 2 name"
        />
        <Select
          value={newConnection.type}
          onValueChange={v =>
            setNewConnection(prev => ({
              ...prev,
              type: v as CharacterConnection['connectionType'],
            }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Connection type" />
          </SelectTrigger>
          <SelectContent>
            {CONNECTION_TYPE_OPTIONS.map(opt => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          value={newConnection.description}
          onChange={e =>
            setNewConnection(prev => ({ ...prev, description: e.target.value }))
          }
          placeholder="Brief description..."
        />
        <Button
          type="button"
          onClick={addConnection}
          disabled={!newConnection.from.trim() || !newConnection.to.trim()}
          className="sm:col-span-2"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Connection
        </Button>
      </div>

      <div className="space-y-2">
        {connections.map(conn => (
          <div
            key={conn.id}
            className="flex items-center gap-2 rounded-lg border p-3"
          >
            <Link2 className="text-muted-foreground h-4 w-4 shrink-0" />
            <div className="flex-1">
              <div className="flex items-center gap-1 text-sm font-medium">
                <span>{conn.fromCharacterName}</span>
                <ChevronRight className="h-3 w-3" />
                <span>{conn.toCharacterName}</span>
              </div>
              <div className="text-muted-foreground flex items-center gap-2 text-xs">
                <Badge variant="outline" className="text-xs">
                  {CONNECTION_TYPE_OPTIONS.find(
                    o => o.value === conn.connectionType
                  )?.label ?? conn.connectionType}
                </Badge>
                {conn.description && <span>{conn.description}</span>}
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => removeConnection(conn.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ))}
        {connections.length === 0 && (
          <p className="text-muted-foreground text-sm italic">
            No character connections yet. Add how the party members know each
            other.
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Worldbuilding Notes Editor
// ─────────────────────────────────────────────────────────────────────────────

const WORLDBUILDING_CATEGORY_LABELS: Record<
  WorldbuildingNote['category'],
  string
> = {
  geography: 'Geography',
  culture: 'Culture',
  history: 'History',
  magic: 'Magic',
  politics: 'Politics',
  religion: 'Religion',
  technology: 'Technology',
  other: 'Other',
};

export function WorldbuildingNotesEditor({
  notes,
  onChange,
}: {
  notes: WorldbuildingNote[];
  onChange: (notes: WorldbuildingNote[]) => void;
}) {
  const [newNote, setNewNote] = useState({
    title: '',
    description: '',
    category: 'other' as WorldbuildingNote['category'],
  });

  const addNote = useCallback(() => {
    if (!newNote.description.trim()) return;
    const note: WorldbuildingNote = {
      id: generateSessionZeroItemId('worldnote'),
      title: newNote.title.trim(),
      description: newNote.description.trim(),
      category: newNote.category,
      isCanon: true,
      notes: '',
    };
    onChange([...notes, note]);
    setNewNote({ title: '', description: '', category: 'other' });
  }, [newNote, notes, onChange]);

  const removeNote = useCallback(
    (id: string) => {
      onChange(notes.filter(n => n.id !== id));
    },
    [notes, onChange]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2">
        <Input
          value={newNote.title}
          onChange={e =>
            setNewNote(prev => ({ ...prev, title: e.target.value }))
          }
          placeholder="Title (optional)"
        />
        <Select
          value={newNote.category}
          onValueChange={v =>
            setNewNote(prev => ({
              ...prev,
              category: v as WorldbuildingNote['category'],
            }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(WORLDBUILDING_CATEGORY_LABELS).map(
              ([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
        <Textarea
          value={newNote.description}
          onChange={e =>
            setNewNote(prev => ({ ...prev, description: e.target.value }))
          }
          placeholder="Describe this worldbuilding element..."
          rows={2}
          className="sm:col-span-2"
        />
        <Button
          type="button"
          onClick={addNote}
          disabled={!newNote.description.trim()}
          className="sm:col-span-2"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Note
        </Button>
      </div>

      <div className="space-y-2">
        {notes.map(note => (
          <div key={note.id} className="rounded-lg border p-3">
            <div className="mb-1 flex items-start justify-between">
              <div>
                {note.title && (
                  <p className="text-sm font-medium">{note.title}</p>
                )}
                <Badge variant="outline" className="text-xs">
                  {WORLDBUILDING_CATEGORY_LABELS[note.category]}
                </Badge>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => removeNote(note.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
            <p className="text-muted-foreground text-sm">{note.description}</p>
          </div>
        ))}
        {notes.length === 0 && (
          <p className="text-muted-foreground text-sm italic">
            No worldbuilding notes yet. Add details your players contributed.
          </p>
        )}
      </div>
    </div>
  );
}
