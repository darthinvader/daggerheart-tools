import type {
  Countdown,
  CountdownTrigger,
  CreateCountdownOptions,
  RollResult,
  VarianceMode,
} from '@/lib/schemas/countdown';
import { VARIANCE_RANGES } from '@/lib/schemas/countdown';
import { generateId } from '@/lib/utils';

function calculateVarianceStart(
  segments: number,
  variance: VarianceMode
): number {
  if (variance === 'none') return 0;
  const maxVariance = Math.floor(segments * VARIANCE_RANGES[variance]);
  return Math.floor(Math.random() * (maxVariance + 1));
}

export function createCountdown(options: CreateCountdownOptions): Countdown;
export function createCountdown(
  name: string,
  segments?: number,
  type?: 'threat' | 'opportunity' | 'neutral'
): Countdown;
export function createCountdown(
  nameOrOptions: string | CreateCountdownOptions,
  segments: number = 6,
  type: 'threat' | 'opportunity' | 'neutral' = 'neutral'
): Countdown {
  if (typeof nameOrOptions === 'string') {
    return {
      id: generateId(),
      name: nameOrOptions,
      segments,
      filled: 0,
      type,
      createdAt: new Date().toISOString(),
      dynamicAdvancement: false,
      behavior: 'once',
      loopCount: 0,
      variance: 'none',
    };
  }

  const opts = nameOrOptions;
  const countdownSegments = opts.segments ?? 6;
  const variance = opts.variance ?? 'none';
  const startingFilled = calculateVarianceStart(countdownSegments, variance);

  const countdown: Countdown = {
    id: generateId(),
    name: opts.name,
    description: opts.description,
    segments: countdownSegments,
    filled: startingFilled,
    type: opts.type ?? 'neutral',
    createdAt: new Date().toISOString(),
    dynamicAdvancement: opts.dynamicAdvancement ?? false,
    behavior: opts.behavior ?? 'once',
    loopCount: 0,
    variance,
    advancementHistory: [],
  };

  if (opts.trigger) {
    countdown.trigger = {
      id: generateId(),
      description: opts.trigger.description,
      action: opts.trigger.action,
      fired: false,
    };
  }

  return countdown;
}

export interface AdvanceResult {
  countdown: Countdown;
  completed: boolean;
  triggerFired: boolean;
  looped: boolean;
  trigger?: CountdownTrigger;
}

export function advanceCountdownWithResult(
  countdown: Countdown,
  amount: number = 1,
  rollResult?: RollResult
): AdvanceResult {
  const newFilled = Math.min(
    countdown.segments,
    Math.max(0, countdown.filled + amount)
  );

  const wasComplete = countdown.filled >= countdown.segments;
  const isNowComplete = newFilled >= countdown.segments;
  const justCompleted = !wasComplete && isNowComplete;

  const historyEntry = {
    amount,
    rollResult,
    timestamp: new Date().toISOString(),
  };

  let updatedCountdown: Countdown = {
    ...countdown,
    filled: newFilled,
    advancementHistory: [...(countdown.advancementHistory ?? []), historyEntry],
  };

  let looped = false;
  let triggerFired = false;
  let firedTrigger: CountdownTrigger | undefined;

  if (justCompleted) {
    if (updatedCountdown.trigger && !updatedCountdown.trigger.fired) {
      triggerFired = true;
      firedTrigger = { ...updatedCountdown.trigger, fired: true };
      updatedCountdown = {
        ...updatedCountdown,
        trigger: firedTrigger,
      };
    }

    if (updatedCountdown.behavior === 'loop') {
      looped = true;
      const newStart = calculateVarianceStart(
        updatedCountdown.segments,
        updatedCountdown.variance
      );
      updatedCountdown = {
        ...updatedCountdown,
        filled: newStart,
        loopCount: updatedCountdown.loopCount + 1,
        trigger: updatedCountdown.trigger
          ? { ...updatedCountdown.trigger, fired: false }
          : undefined,
      };
    }
  }

  return {
    countdown: updatedCountdown,
    completed: justCompleted,
    triggerFired,
    looped,
    trigger: firedTrigger,
  };
}
