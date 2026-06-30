import { getDeviceId } from './device-id';

/** Hybrid logical clock — standard pattern for offline-first ordering. */
export interface HybridLogicalClock {
  wallTime: number;
  logical: number;
  deviceId: string;
}

/** Advance the clock for a new local edit. */
export function tickHlc(
  previous: HybridLogicalClock | null
): HybridLogicalClock {
  const now = Date.now();
  const deviceId = getDeviceId();
  if (!previous) {
    return { wallTime: now, logical: 0, deviceId };
  }
  const wallTime = Math.max(now, previous.wallTime);
  const logical = wallTime === previous.wallTime ? previous.logical + 1 : 0;
  return { wallTime, logical, deviceId };
}

export function formatHlcTimestamp(hlc: HybridLogicalClock): string {
  return new Date(hlc.wallTime).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
