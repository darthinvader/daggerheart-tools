import {
  ListMusic,
  Music,
  Pause,
  Search,
  StopCircle,
  Volume2,
  VolumeX,
  Waves,
  Zap,
} from 'lucide-react';
import { GmEmptyState } from '@/components/gm/gm-surface';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { CreateTrackInput } from '@/features/soundboard/soundboard-storage';
import type {
  SoundboardPreset,
  SoundboardTrack,
  TrackCategory,
} from '@/lib/schemas/soundboard';
import { cn } from '@/lib/utils';
import AddTrackDialog from './add-track-dialog';
import EmbedPlayer from './embed-player';
import { formatTime } from './format-time';
import PresetManager from './preset-manager';
import TrackCard from './track-card';
import type {
  EmbedTrackInfo,
  SoundboardPlayer,
} from './use-soundboard-panel-core';

const CATEGORY_FILTERS: Array<{
  value: TrackCategory | 'all';
  label: string;
  icon: React.ReactNode;
}> = [
  { value: 'all', label: 'All', icon: <Music className="size-3.5" /> },
  { value: 'ambient', label: 'Ambient', icon: <Waves className="size-3.5" /> },
  { value: 'music', label: 'Music', icon: <Music className="size-3.5" /> },
  { value: 'sfx', label: 'SFX', icon: <Zap className="size-3.5" /> },
];

export function SoundboardLoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="bg-muted h-8 w-48 animate-pulse rounded" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-muted h-28 animate-pulse rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export function SoundboardToolbar({
  player,
  presets,
  tracks,
  onStopAll,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  onAddTrack,
}: {
  player: SoundboardPlayer;
  presets: SoundboardPreset[];
  tracks: SoundboardTrack[];
  onStopAll: () => void;
  onSavePreset: (name: string, description: string) => void;
  onLoadPreset: (preset: SoundboardPreset) => void;
  onDeletePreset: (presetId: string) => Promise<void>;
  onAddTrack: (input: Omit<CreateTrackInput, 'volume'>) => Promise<void>;
}) {
  return (
    <div className="gm-surface-card flex flex-wrap items-center gap-3 rounded-lg px-3 py-2.5">
      {/* Master volume */}
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() =>
                player.setMasterVolume(player.masterVolume > 0 ? 0 : 1)
              }
              className="text-muted-foreground hover:text-foreground hover:bg-muted flex size-8 items-center justify-center rounded-lg transition-colors"
              aria-label="Toggle master mute"
            >
              {player.masterVolume > 0 ? (
                <Volume2 className="size-4" />
              ) : (
                <VolumeX className="size-4" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>Master Volume</TooltipContent>
        </Tooltip>
        <Slider
          value={[player.masterVolume]}
          min={0}
          max={1}
          step={0.05}
          onValueChange={v => player.setMasterVolume(v[0])}
          className="w-28"
          aria-label="Master volume"
        />
        <span className="text-muted-foreground w-9 text-xs tabular-nums">
          {Math.round(player.masterVolume * 100)}%
        </span>
      </div>

      <div className="bg-border h-6 w-px" />

      {/* Stop all */}
      {player.playingCount > 0 && (
        <Button
          size="sm"
          variant="destructive"
          onClick={onStopAll}
          aria-label="Stop all tracks"
          className="gap-1.5 rounded-lg"
        >
          <StopCircle className="size-4" />
          Stop All
        </Button>
      )}

      <div className="flex-1" />

      {/* Actions */}
      <PresetManager
        presets={presets}
        tracks={tracks}
        onSave={onSavePreset}
        onLoad={onLoadPreset}
        onDelete={onDeletePreset}
      />
      <AddTrackDialog onAdd={onAddTrack} />
    </div>
  );
}

export function SoundboardSearchFilter({
  searchQuery,
  filter,
  onSearchChange,
  onFilterChange,
}: {
  searchQuery: string;
  filter: TrackCategory | 'all';
  onSearchChange: (value: string) => void;
  onFilterChange: (value: TrackCategory | 'all') => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative max-w-xs flex-1">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          placeholder="Search tracks…"
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          className="pr-8 pl-9"
          aria-label="Search tracks"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 size-4 -translate-y-1/2"
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
      <div className="flex gap-1.5">
        {CATEGORY_FILTERS.map(cat => (
          <button
            key={cat.value}
            onClick={() => onFilterChange(cat.value)}
            aria-label={`Filter by ${cat.label}`}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
              filter === cat.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {cat.icon}
            <span className="hidden sm:inline">{cat.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PlayingCountBadge({
  playingCount,
  embedCount,
}: {
  playingCount: number;
  embedCount: number;
}) {
  if (playingCount === 0 && embedCount === 0) return null;
  const total = playingCount + embedCount;
  return (
    <div className="flex items-center gap-2">
      <Badge
        variant="secondary"
        className="gap-1.5 rounded-lg px-3 py-1 text-xs"
      >
        <Pause className="size-3" />
        {total} track{total !== 1 ? 's' : ''} playing
      </Badge>
    </div>
  );
}

export function NowPlayingBar({
  player,
  tracks,
}: {
  player: SoundboardPlayer;
  tracks: SoundboardTrack[];
}) {
  if (player.playingCount === 0) return null;
  return (
    <div className="bg-muted/30 flex flex-wrap items-center gap-2 rounded-xl border px-4 py-3">
      <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        Now Playing
      </span>
      {tracks
        .filter(t => player.isPlaying(t.id) || player.isPaused(t.id))
        .map(t => {
          const prog = player.getProgress(t.id);
          return (
            <Badge
              key={t.id}
              variant={player.isPaused(t.id) ? 'outline' : 'default'}
              className="gap-1.5 rounded-md text-xs"
            >
              {t.name}
              {prog.duration > 0 && (
                <span className="tabular-nums opacity-70">
                  {formatTime(prog.currentTime)}/{formatTime(prog.duration)}
                </span>
              )}
            </Badge>
          );
        })}
    </div>
  );
}

export function EmbedPlayerGrid({
  embedTracks,
  onStop,
}: {
  embedTracks: Map<string, EmbedTrackInfo>;
  onStop: (trackId: string) => void;
}) {
  if (embedTracks.size === 0) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[...embedTracks.entries()].map(([id, info]) => (
        <EmbedPlayer
          key={id}
          url={info.url}
          trackName={info.name}
          loop={info.loop}
          onClose={() => onStop(id)}
        />
      ))}
    </div>
  );
}

export function SoundboardTrackContent({
  player,
  tracks,
  filteredTracks,
  embedTracks,
  onPlay,
  onPause,
  onResume,
  onStop,
  onVolumePreview,
  onVolumeChange,
  onLoopChange,
  onSeek,
  onDelete,
  onAddTrack,
  onClearFilters,
}: {
  player: SoundboardPlayer;
  tracks: SoundboardTrack[];
  filteredTracks: SoundboardTrack[];
  embedTracks: Map<string, EmbedTrackInfo>;
  onPlay: (track: SoundboardTrack) => void;
  onPause: (trackId: string) => void;
  onResume: (trackId: string) => void;
  onStop: (trackId: string) => void;
  onVolumePreview: (trackId: string, volume: number) => void;
  onVolumeChange: (trackId: string, volume: number) => Promise<void>;
  onLoopChange: (trackId: string, loop: boolean) => Promise<void>;
  onSeek: (trackId: string, time: number) => void;
  onDelete: (trackId: string) => Promise<void>;
  onAddTrack: (input: Omit<CreateTrackInput, 'volume'>) => Promise<void>;
  onClearFilters: () => void;
}) {
  if (filteredTracks.length > 0) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTracks.map(track => (
          <TrackCard
            key={track.id}
            track={track}
            isPlaying={player.isPlaying(track.id) || embedTracks.has(track.id)}
            isPaused={player.isPaused(track.id)}
            isEmbed={track.source !== 'direct'}
            progress={player.getProgress(track.id)}
            onPlay={onPlay}
            onPause={onPause}
            onResume={onResume}
            onStop={onStop}
            onVolumePreview={onVolumePreview}
            onVolumeChange={onVolumeChange}
            onLoopChange={onLoopChange}
            onSeek={onSeek}
            onDelete={onDelete}
          />
        ))}
      </div>
    );
  }

  if (tracks.length === 0) {
    return (
      <GmEmptyState
        icon={ListMusic}
        title="No tracks yet"
        description="Add YouTube, SoundCloud, or direct audio URLs to build your session soundboard."
        action={<AddTrackDialog onAdd={onAddTrack} />}
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <Search className="text-muted-foreground size-8" />
      <p className="text-muted-foreground text-sm">
        No tracks match your search.
      </p>
      <Button variant="ghost" size="sm" onClick={onClearFilters}>
        Clear filters
      </Button>
    </div>
  );
}
