// Main Soundboard Panel — manages track library, playback, presets, and embedded players.

import {
  EmbedPlayerGrid,
  NowPlayingBar,
  PlayingCountBadge,
  SoundboardLoadingSkeleton,
  SoundboardSearchFilter,
  SoundboardToolbar,
  SoundboardTrackContent,
} from './soundboard-panel-parts';
import { useSoundboardPanelCore } from './use-soundboard-panel-core';

export default function SoundboardPanel() {
  const core = useSoundboardPanelCore();

  if (core.loading) {
    return <SoundboardLoadingSkeleton />;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
      {/* Toolbar */}
      <SoundboardToolbar
        player={core.player}
        presets={core.presets}
        tracks={core.tracks}
        onStopAll={core.handleStopAll}
        onSavePreset={core.handleSavePreset}
        onLoadPreset={core.handleLoadPreset}
        onDeletePreset={core.handleDeletePreset}
        onAddTrack={core.handleAddTrack}
      />

      {/* Search + category filter */}
      <SoundboardSearchFilter
        searchQuery={core.searchQuery}
        filter={core.filter}
        onSearchChange={core.setSearchQuery}
        onFilterChange={core.setFilter}
      />

      {/* Active playing count badge */}
      <PlayingCountBadge
        playingCount={core.player.playingCount}
        embedCount={core.embedTracks.size}
      />

      {/* Now-playing mini bar */}
      <NowPlayingBar player={core.player} tracks={core.tracks} />

      {/* Embed players (YouTube / SoundCloud) */}
      <EmbedPlayerGrid
        embedTracks={core.embedTracks}
        onStop={core.handleStop}
      />

      {/* Track grid */}
      <SoundboardTrackContent
        player={core.player}
        tracks={core.tracks}
        filteredTracks={core.filteredTracks}
        embedTracks={core.embedTracks}
        onPlay={core.handlePlay}
        onPause={core.handlePause}
        onResume={core.handleResume}
        onStop={core.handleStop}
        onVolumePreview={core.handleVolumePreview}
        onVolumeChange={core.handleVolumeChange}
        onLoopChange={core.handleLoopChange}
        onSeek={core.handleSeek}
        onDelete={core.handleDeleteTrack}
        onAddTrack={core.handleAddTrack}
        onClearFilters={core.clearFilters}
      />
    </div>
  );
}
