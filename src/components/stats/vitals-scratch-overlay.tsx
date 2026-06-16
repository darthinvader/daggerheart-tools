import { cn } from '@/lib/utils';

/**
 * Claw scratch marks on the vitals panel — PNG asset with transparent background.
 * Wipe: clip-path inset top→bottom (emilkowal / CSS-Tricks clip-path)
 *   https://css-tricks.com/animating-with-clip-path/
 */

const SCRATCH_ASSET = '/assets/Claw-Scratch-PNG-Free-Download.png';

function ScratchImage({ className }: { className?: string }) {
  return (
    <img
      src={SCRATCH_ASSET}
      alt=""
      className={className}
      aria-hidden
      draggable={false}
    />
  );
}

/** Static icon beside each scar row */
export function ScarScratchMark({ className }: { className?: string }) {
  return <ScratchImage className={cn('build-vital-scar-mark', className)} />;
}

/** Full-panel flash when a scar is added — vertical sweep with shake. */
export function VitalsScratchOverlay({ active }: { active?: boolean }) {
  return (
    <div
      className={cn('build-vitals-scratch-fx', active && 'is-active')}
      aria-hidden
    >
      <div className="build-vitals-scratch-track">
        <ScratchImage className="build-vitals-scratch-art" />
      </div>
    </div>
  );
}
