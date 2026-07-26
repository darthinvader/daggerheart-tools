import { X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import { restDiceEngine } from '@/lib/character-sheet/rest-dice-engine';
import {
  buildRestDiceNotation,
  normalizeRestDicePreferences,
  type RestDicePreferences,
} from '@/lib/character-sheet/rest-dice-prefs';
import type { RestDiceRollPresentation } from '@/lib/character-sheet/rest-dice-presentation';
import { cn } from '@/lib/utils';

import { RestDiceRevealGlow, RestDiceRevealOverlay } from './rest-dice-reveal';

interface RestDiceBounceDie {
  rolled: number;
}

export interface RestDiceBounceRequest {
  id: string;
  label?: string;
  dice: RestDiceBounceDie[];
  /** Override default d4 notation (e.g. `2d12@5,8`). */
  notation?: string;
  presentation: RestDiceRollPresentation;
  onApply: () => void;
  onDismiss: () => void;
}

function isDismissKey(event: KeyboardEvent): boolean {
  return (
    event.key === 'Escape' ||
    event.key === 'Enter' ||
    event.key === ' ' ||
    event.code === 'Enter' ||
    event.code === 'NumpadEnter' ||
    event.code === 'Space'
  );
}

interface BounceRollState {
  activeIdRef: RefObject<string | null>;
  appliedRef: RefObject<boolean>;
  requestRef: RefObject<RestDiceBounceRequest | null>;
  rollGenRef: RefObject<number>;
  setPresentation: (value: RestDiceRollPresentation | null) => void;
  setSettledRollId: (value: string | null) => void;
  setShowResultUi: (value: boolean) => void;
}

function useRequestIdReset(
  request: RestDiceBounceRequest | null,
  state: BounceRollState
) {
  const lastRequestIdRef = useRef<string | null>(null);
  useEffect(() => {
    const nextId = request?.id ?? null;
    if (nextId === lastRequestIdRef.current) return;
    lastRequestIdRef.current = nextId;
    state.setSettledRollId(null);
    state.setPresentation(null);
    state.setShowResultUi(false);
  }, [request?.id, state]);

  useEffect(() => {
    const { requestRef } = state;
    requestRef.current = request;
  }, [request, state]);
}

function useBounceRollLifecycle(
  request: RestDiceBounceRequest | null,
  prefs: RestDicePreferences,
  state: BounceRollState
) {
  const dismiss = useCallback(() => {
    const { activeIdRef, appliedRef, requestRef } = state;
    const active = requestRef.current;
    if (!active || activeIdRef.current !== active.id) return;
    activeIdRef.current = null;
    appliedRef.current = false;
    state.setSettledRollId(null);
    state.setPresentation(null);
    state.setShowResultUi(false);
    restDiceEngine.hide();
    active.onDismiss();
  }, [state]);

  const finalizeSettled = useCallback(
    (active: RestDiceBounceRequest) => {
      const { activeIdRef, appliedRef } = state;
      if (activeIdRef.current !== active.id) return;
      if (!appliedRef.current) {
        // eslint-disable-next-line react-hooks/immutability -- refs are the mutable channel here
        appliedRef.current = true;
        active.onApply();
      }
      state.setPresentation(active.presentation);
      state.setSettledRollId(active.id);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          state.setShowResultUi(true);
        });
      });
    },
    [state]
  );

  useEffect(() => {
    if (!request) return;

    const active = request;
    const { rollGenRef, activeIdRef, appliedRef } = state;
    const rollGen = ++rollGenRef.current;
    // eslint-disable-next-line react-hooks/immutability -- refs are the mutable channel here
    activeIdRef.current = active.id;
    appliedRef.current = false;

    const notation = active.notation ?? buildRestDiceNotation(active.dice);
    let cancelled = false;

    void (async () => {
      try {
        await restDiceEngine.roll(notation, prefs, {
          onPresentationComplete: () => {
            if (cancelled || state.rollGenRef.current !== rollGen) return;
            finalizeSettled(active);
          },
        });
      } catch (error) {
        if (cancelled || state.rollGenRef.current !== rollGen) return;
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes('superseded')) return;
        console.error('Rest dice bounce failed:', error);
        if (activeIdRef.current === active.id) {
          if (!appliedRef.current) {
            appliedRef.current = true;
            active.onApply();
          }
          dismiss();
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [request?.id, prefs, dismiss, finalizeSettled, state]);

  return dismiss;
}

function useSettledDismissListeners(
  phase: 'rolling' | 'settled' | null,
  dismiss: () => void
) {
  useEffect(() => {
    if (phase !== 'settled') return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (!isDismissKey(event)) return;
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('.rest-dice-bounce-dismiss-btn')) return;
      dismiss();
    };

    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [phase, dismiss]);
}

function BounceRollHud({ label }: { label?: string }) {
  return (
    <div className="rest-dice-bounce-hud">
      {label ? <p className="rest-dice-bounce-label">{label}</p> : null}
      <p className="rest-dice-bounce-status">Rolling…</p>
    </div>
  );
}

function BounceDismissControls({ onDismiss }: { onDismiss: () => void }) {
  return (
    <>
      <Button
        type="button"
        size="icon"
        variant="secondary"
        className="rest-dice-bounce-dismiss-btn"
        aria-label="Dismiss roll"
        onClick={event => {
          event.stopPropagation();
          onDismiss();
        }}
      >
        <X className="size-4" aria-hidden />
      </Button>
      <p className="rest-dice-bounce-dismiss-hint">
        Click anywhere · Enter · Space · Esc
      </p>
    </>
  );
}

function BounceLayerContent({
  request,
  prefs,
  phase,
  presentation,
  showResultUi,
  dismiss,
}: {
  request: RestDiceBounceRequest;
  prefs: RestDicePreferences;
  phase: 'rolling' | 'settled' | null;
  presentation: RestDiceRollPresentation | null;
  showResultUi: boolean;
  dismiss: () => void;
}) {
  const showHud = prefs.showRollHud && phase === 'rolling';
  const canDismiss = phase === 'settled';
  const showPresentation =
    canDismiss &&
    showResultUi &&
    presentation !== null &&
    (prefs.cinematicReveal ? prefs.showResultBelow : true);

  return (
    <div
      className={cn(
        'rest-dice-bounce-layer',
        canDismiss && 'rest-dice-bounce-layer--awaiting-dismiss'
      )}
      role={showHud || showPresentation ? 'status' : 'presentation'}
      aria-live={showHud || showPresentation ? 'polite' : 'off'}
    >
      {canDismiss ? (
        <button
          type="button"
          className="rest-dice-bounce-backdrop"
          aria-label="Dismiss roll"
          onClick={dismiss}
        />
      ) : null}
      {showHud ? <BounceRollHud label={request.label} /> : null}
      {showPresentation && presentation ? (
        <>
          <RestDiceRevealGlow visible />
          <RestDiceRevealOverlay presentation={presentation} visible />
        </>
      ) : null}
      {canDismiss ? <BounceDismissControls onDismiss={dismiss} /> : null}
    </div>
  );
}

/**
 * Physics roll → hold until dismissed. UI mounts inside the dice stage (below WebGL).
 */
export function RestDiceBounceLayer({
  request,
  dicePrefs,
}: {
  request: RestDiceBounceRequest | null;
  dicePrefs?: Partial<RestDicePreferences> | null;
}) {
  const prefs = normalizeRestDicePreferences(dicePrefs);
  const [settledRollId, setSettledRollId] = useState<string | null>(null);
  const [presentation, setPresentation] =
    useState<RestDiceRollPresentation | null>(null);
  const [showResultUi, setShowResultUi] = useState(false);

  const state = useMemo<BounceRollState>(
    () => ({
      activeIdRef: { current: null },
      appliedRef: { current: false },
      requestRef: { current: null },
      rollGenRef: { current: 0 },
      setPresentation,
      setSettledRollId,
      setShowResultUi,
    }),
    []
  );

  useRequestIdReset(request, state);

  const phase = !request
    ? null
    : settledRollId === request.id
      ? 'settled'
      : 'rolling';

  const dismiss = useBounceRollLifecycle(request, prefs, state);

  useSettledDismissListeners(phase, dismiss);

  const uiMount =
    request && typeof document !== 'undefined'
      ? restDiceEngine.getUiMount()
      : null;

  if (!request || !uiMount) return null;

  return createPortal(
    <BounceLayerContent
      request={request}
      prefs={prefs}
      phase={phase}
      presentation={presentation}
      showResultUi={showResultUi}
      dismiss={dismiss}
    />,
    uiMount
  );
}
