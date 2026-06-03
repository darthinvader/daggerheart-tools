// Dialog for adding a new audio track to the soundboard via URL.

import { Link2, Music, Plus, Tag } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { parseTrackUrl } from '@/features/soundboard/track-url-utils';
import type { TrackCategory } from '@/lib/schemas/soundboard';

function UrlHelpText() {
  return (
    <p className="text-muted-foreground text-xs">
      Supports YouTube, SoundCloud, or direct links to audio files. Try{' '}
      <a
        href="https://freesound.org"
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        Freesound.org
      </a>
      ,{' '}
      <a
        href="https://incompetech.com"
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        Incompetech
      </a>
      , or{' '}
      <a
        href="https://tabletopaudio.com"
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        Tabletop Audio
      </a>{' '}
      for free TTRPG audio.
    </p>
  );
}

interface AddTrackDialogProps {
  onAdd: (track: {
    name: string;
    url: string;
    source: 'youtube' | 'soundcloud' | 'direct';
    category: TrackCategory;
    tags: string[];
    loop: boolean;
  }) => void;
}

export default function AddTrackDialog({ onAdd }: AddTrackDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<TrackCategory>('ambient');
  const [tags, setTags] = useState('');
  const [loop, setLoop] = useState(false);
  const [urlError, setUrlError] = useState('');

  const reset = useCallback(() => {
    setName('');
    setUrl('');
    setCategory('ambient');
    setTags('');
    setLoop(false);
    setUrlError('');
  }, []);

  const handleSubmit = useCallback(() => {
    if (!name.trim() || !url.trim()) return;

    try {
      new URL(url);
    } catch {
      setUrlError('Please enter a valid URL');
      return;
    }

    const parsed = parseTrackUrl(url);

    onAdd({
      name: name.trim(),
      url: parsed.url,
      source: parsed.source,
      category,
      tags: tags
        .split(',')
        .map(t => t.trim())
        .filter(Boolean),
      loop,
    });

    reset();
    setOpen(false);
  }, [name, url, category, tags, loop, onAdd, reset]);

  const handleUrlChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setUrl(e.target.value);
      setUrlError('');
    },
    []
  );

  const handleCategoryChange = useCallback(
    (v: string) => setCategory(v as TrackCategory),
    []
  );

  const handleCancel = useCallback(() => {
    reset();
    setOpen(false);
  }, [reset]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5 rounded-lg" aria-label="Add track">
          <Plus className="size-4" />
          Add Track
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Music className="text-primary size-5" />
            Add Audio Track
          </DialogTitle>
          <DialogDescription>
            Paste a YouTube, SoundCloud, or direct audio URL. CC0 / royalty-free
            sources recommended.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="track-name" className="text-sm font-medium">
              Track Name
            </Label>
            <Input
              id="track-name"
              placeholder="e.g. Tavern Ambience"
              value={name}
              onChange={e => setName(e.target.value)}
              maxLength={200}
              className="h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="track-url" className="text-sm font-medium">
              <span className="flex items-center gap-1.5">
                <Link2 className="size-3.5" />
                Audio URL
              </span>
            </Label>
            <Input
              id="track-url"
              placeholder="https://youtube.com/watch?v=... or direct .mp3 link"
              value={url}
              onChange={handleUrlChange}
              className="h-10"
            />
            {urlError && <p className="text-destructive text-xs">{urlError}</p>}
            <UrlHelpText />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="track-category" className="text-sm font-medium">
                Category
              </Label>
              <Select value={category} onValueChange={handleCategoryChange}>
                <SelectTrigger id="track-category" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ambient">Ambient</SelectItem>
                  <SelectItem value="music">Music</SelectItem>
                  <SelectItem value="sfx">SFX</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="track-tags" className="text-sm font-medium">
                <span className="flex items-center gap-1.5">
                  <Tag className="size-3.5" />
                  Tags
                </span>
              </Label>
              <Input
                id="track-tags"
                placeholder="tavern, rain, forest"
                value={tags}
                onChange={e => setTags(e.target.value)}
                className="h-10"
              />
            </div>
          </div>

          <div className="bg-muted/30 flex items-center gap-3 rounded-lg border px-4 py-3">
            <Switch id="track-loop" checked={loop} onCheckedChange={setLoop} />
            <div className="space-y-0.5">
              <Label htmlFor="track-loop" className="text-sm font-medium">
                Loop by default
              </Label>
              <p className="text-muted-foreground text-xs">
                Automatically repeat this track when it finishes playing
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!name.trim() || !url.trim()}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            Add Track
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
