import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { toast } from 'sonner';
import {
  createSoundboardPreset,
  createSoundboardTrack,
  type CreateTrackInput,
  deleteSoundboardPreset,
  deleteSoundboardTrack,
  listSoundboardPresets,
  listSoundboardTracks,
  updateSoundboardTrack,
} from '@/features/soundboard/soundboard-storage';
import type {
  SoundboardPreset,
  SoundboardTrack,
  TrackCategory,
} from '@/lib/schemas/soundboard';
import { useSoundboardPlayer } from './use-soundboard-player';

export type EmbedTrackInfo = { url: string; name: string; loop: boolean };

function useEmbedTracks() {
  const [embedTracks, setEmbedTracks] = useState<Map<string, EmbedTrackInfo>>(
    new Map()
  );

  const addEmbed = useCallback(
    (id: string, info: EmbedTrackInfo) =>
      setEmbedTracks(prev => {
        const next = new Map(prev);
        next.set(id, info);
        return next;
      }),
    []
  );

  const removeEmbed = useCallback(
    (id: string) =>
      setEmbedTracks(prev => {
        const next = new Map(prev);
        next.delete(id);
        return next;
      }),
    []
  );

  return { embedTracks, setEmbedTracks, addEmbed, removeEmbed };
}

function useSoundboardData() {
  const [tracks, setTracks] = useState<SoundboardTrack[]>([]);
  const [presets, setPresets] = useState<SoundboardPreset[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [trackData, presetData] = await Promise.all([
        listSoundboardTracks(),
        listSoundboardPresets(),
      ]);
      setTracks(trackData);
      setPresets(presetData);
    } catch {
      toast.error('Failed to load soundboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  return { tracks, setTracks, presets, setPresets, loading };
}

function useTrackFilter(tracks: SoundboardTrack[]) {
  const [filter, setFilter] = useState<TrackCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTracks = useMemo(() => {
    let result = tracks;
    if (filter !== 'all') {
      result = result.filter(t => t.category === filter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        t =>
          t.name.toLowerCase().includes(q) ||
          t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }
    return result;
  }, [tracks, filter, searchQuery]);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setFilter('all');
  }, []);

  return {
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    filteredTracks,
    clearFilters,
  };
}

type Player = ReturnType<typeof useSoundboardPlayer>;

function useTrackCrud({
  player,
  setTracks,
  removeEmbed,
}: {
  player: Player;
  setTracks: Dispatch<SetStateAction<SoundboardTrack[]>>;
  removeEmbed: (id: string) => void;
}) {
  const handleAddTrack = useCallback(
    async (input: Omit<CreateTrackInput, 'volume'>) => {
      try {
        const track = await createSoundboardTrack({ ...input, volume: 0.5 });
        setTracks(prev => [track, ...prev]);
        toast.success(`Added "${track.name}"`);
      } catch {
        toast.error('Failed to add track');
      }
    },
    [setTracks]
  );

  const handleDeleteTrack = useCallback(
    async (trackId: string) => {
      try {
        player.stop(trackId);
        removeEmbed(trackId);
        await deleteSoundboardTrack(trackId);
        setTracks(prev => prev.filter(t => t.id !== trackId));
        toast.success('Track removed');
      } catch {
        toast.error('Failed to delete track');
      }
    },
    [player, setTracks, removeEmbed]
  );

  return { handleAddTrack, handleDeleteTrack };
}

function usePlaybackControls({
  player,
  tracks,
  setTracks,
  addEmbed,
  removeEmbed,
  setEmbedTracks,
}: {
  player: Player;
  tracks: SoundboardTrack[];
  setTracks: Dispatch<SetStateAction<SoundboardTrack[]>>;
  addEmbed: (id: string, info: EmbedTrackInfo) => void;
  removeEmbed: (id: string) => void;
  setEmbedTracks: Dispatch<SetStateAction<Map<string, EmbedTrackInfo>>>;
}) {
  const handlePlay = useCallback(
    (track: SoundboardTrack) => {
      if (track.source === 'direct') {
        player.play(track.id, track.url, track.volume, track.loop);
      } else {
        // YouTube / SoundCloud — open embed player
        addEmbed(track.id, {
          url: track.url,
          name: track.name,
          loop: track.loop,
        });
      }
    },
    [player, addEmbed]
  );

  const handlePause = useCallback(
    (trackId: string) => {
      player.pause(trackId);
    },
    [player]
  );

  const handleResume = useCallback(
    (trackId: string) => {
      player.resume(trackId);
    },
    [player]
  );

  const handleStop = useCallback(
    (trackId: string) => {
      player.stop(trackId);
      removeEmbed(trackId);
    },
    [player, removeEmbed]
  );

  const handleVolumeChange = useCallback(
    async (trackId: string, volume: number) => {
      const prevVolume = tracks.find(t => t.id === trackId)?.volume ?? volume;
      player.setVolume(trackId, volume);
      setTracks(prev =>
        prev.map(t => (t.id === trackId ? { ...t, volume } : t))
      );
      try {
        await updateSoundboardTrack(trackId, { volume });
      } catch {
        // Rollback on save failure
        player.setVolume(trackId, prevVolume);
        setTracks(prev =>
          prev.map(t => (t.id === trackId ? { ...t, volume: prevVolume } : t))
        );
      }
    },
    [player, tracks, setTracks]
  );

  const handleVolumePreview = useCallback(
    (trackId: string, volume: number) => {
      player.setVolume(trackId, volume);
      setTracks(prev =>
        prev.map(t => (t.id === trackId ? { ...t, volume } : t))
      );
    },
    [player, setTracks]
  );

  const handleLoopChange = useCallback(
    async (trackId: string, loop: boolean) => {
      const prevLoop = tracks.find(t => t.id === trackId)?.loop ?? loop;
      player.setLoop(trackId, loop);
      setTracks(prev => prev.map(t => (t.id === trackId ? { ...t, loop } : t)));
      try {
        await updateSoundboardTrack(trackId, { loop });
      } catch {
        // Rollback on save failure
        player.setLoop(trackId, prevLoop);
        setTracks(prev =>
          prev.map(t => (t.id === trackId ? { ...t, loop: prevLoop } : t))
        );
      }
    },
    [player, tracks, setTracks]
  );

  const handleSeek = useCallback(
    (trackId: string, time: number) => {
      player.seek(trackId, time);
    },
    [player]
  );

  const handleStopAll = useCallback(() => {
    player.stopAll();
    setEmbedTracks(new Map());
  }, [player, setEmbedTracks]);

  return {
    handlePlay,
    handlePause,
    handleResume,
    handleStop,
    handleVolumeChange,
    handleVolumePreview,
    handleLoopChange,
    handleSeek,
    handleStopAll,
  };
}

function usePresetHandlers({
  tracks,
  setPresets,
  player,
  embedTracks,
  addEmbed,
  handleStopAll,
}: {
  tracks: SoundboardTrack[];
  setPresets: Dispatch<SetStateAction<SoundboardPreset[]>>;
  player: Player;
  embedTracks: Map<string, EmbedTrackInfo>;
  addEmbed: (id: string, info: EmbedTrackInfo) => void;
  handleStopAll: () => void;
}) {
  const handleSavePreset = useCallback(
    async (name: string, description: string) => {
      const trackEntries = tracks
        .filter(
          t =>
            player.isPlaying(t.id) ||
            player.isPaused(t.id) ||
            embedTracks.has(t.id)
        )
        .map(t => ({ trackId: t.id, volume: t.volume, loop: t.loop }));

      if (trackEntries.length === 0) {
        toast.error('No tracks are currently playing to save');
        return;
      }

      try {
        const preset = await createSoundboardPreset({
          name,
          description,
          tracks: trackEntries,
        });
        setPresets(prev => [preset, ...prev]);
        toast.success(`Saved scene "${name}"`);
      } catch {
        toast.error('Failed to save scene');
      }
    },
    [tracks, player, embedTracks, setPresets]
  );

  const handleLoadPreset = useCallback(
    (preset: SoundboardPreset) => {
      // Stop everything first
      handleStopAll();

      // Play each track in the preset
      for (const entry of preset.tracks) {
        const track = tracks.find(t => t.id === entry.trackId);
        if (!track) continue;

        if (track.source === 'direct') {
          player.play(track.id, track.url, entry.volume, entry.loop);
        } else {
          addEmbed(track.id, {
            url: track.url,
            name: track.name,
            loop: entry.loop,
          });
        }
      }

      toast.success(`Loaded scene "${preset.name}"`);
    },
    [tracks, player, handleStopAll, addEmbed]
  );

  const handleDeletePreset = useCallback(
    async (presetId: string) => {
      try {
        await deleteSoundboardPreset(presetId);
        setPresets(prev => prev.filter(p => p.id !== presetId));
        toast.success('Scene deleted');
      } catch {
        toast.error('Failed to delete scene');
      }
    },
    [setPresets]
  );

  return { handleSavePreset, handleLoadPreset, handleDeletePreset };
}

export function useSoundboardPanelCore() {
  const player = useSoundboardPlayer();
  const { embedTracks, setEmbedTracks, addEmbed, removeEmbed } =
    useEmbedTracks();
  const { tracks, setTracks, presets, setPresets, loading } =
    useSoundboardData();
  const {
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    filteredTracks,
    clearFilters,
  } = useTrackFilter(tracks);

  const { handleAddTrack, handleDeleteTrack } = useTrackCrud({
    player,
    setTracks,
    removeEmbed,
  });

  const {
    handlePlay,
    handlePause,
    handleResume,
    handleStop,
    handleVolumeChange,
    handleVolumePreview,
    handleLoopChange,
    handleSeek,
    handleStopAll,
  } = usePlaybackControls({
    player,
    tracks,
    setTracks,
    addEmbed,
    removeEmbed,
    setEmbedTracks,
  });

  const { handleSavePreset, handleLoadPreset, handleDeletePreset } =
    usePresetHandlers({
      tracks,
      setPresets,
      player,
      embedTracks,
      addEmbed,
      handleStopAll,
    });

  return {
    tracks,
    presets,
    loading,
    filter,
    searchQuery,
    embedTracks,
    player,
    filteredTracks,
    setSearchQuery,
    setFilter,
    clearFilters,
    handleAddTrack,
    handleDeleteTrack,
    handlePlay,
    handlePause,
    handleResume,
    handleStop,
    handleVolumeChange,
    handleVolumePreview,
    handleLoopChange,
    handleSeek,
    handleStopAll,
    handleSavePreset,
    handleLoadPreset,
    handleDeletePreset,
  };
}

export type SoundboardPlayer = ReturnType<typeof useSoundboardPlayer>;
