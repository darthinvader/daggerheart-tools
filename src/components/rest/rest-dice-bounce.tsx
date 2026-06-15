import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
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

export interface RestDiceBounceDie {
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
  const requestRef = useRef<RestDiceBounceRequest | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const rollGenRef = useRef(0);
  const appliedRef = useRef(false);
  const [settledRollId, setSettledRollId] = useState<string | null>(null);
  const [presentation, setPresentation] =
    useState<RestDiceRollPresentation | null>(null);
  const [showResultUi, setShowResultUi] = useState(false);
  const lastRequestIdRef = useRef<string | null>(null);

  useEffect(() => {
    const nextId = request?.id ?? null;
    if (nextId === lastRequestIdRef.current) return;
    lastRequestIdRef.current = nextId;
    setSettledRollId(null);
    setPresentation(null);
    setShowResultUi(false);
  }, [request?.id]);

  useEffect(() => {
    requestRef.current = request;
  }, [request]);

  const phase = !request
    ? null
    : settledRollId === request.id
      ? 'settled'
      : 'rolling';

  const dismiss = useCallback(() => {
    const active = requestRef.current;
    if (!active || activeIdRef.current !== active.id) return;
    activeIdRef.current = null;
    appliedRef.current = false;
    setSettledRollId(null);
    setPresentation(null);
    setShowResultUi(false);
    restDiceEngine.hide();
    active.onDismiss();
  }, []);

  const finalizeSettled = useCallback((active: RestDiceBounceRequest) => {
    if (activeIdRef.current !== active.id) return;
    if (!appliedRef.current) {
      appliedRef.current = true;
      active.onApply();
    }
    setPresentation(active.presentation);
    setSettledRollId(active.id);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setShowResultUi(true);
      });
    });
  }, []);

  useEffect(() => {
    if (!request) return;

    const active = request;
    const rollGen = ++rollGenRef.current;
    activeIdRef.current = active.id;
    appliedRef.current = false;

    const notation = active.notation ?? buildRestDiceNotation(active.dice);
    let cancelled = false;

    void (async () => {
      try {
        await restDiceEngine.roll(notation, prefs, {
          onPresentationComplete: () => {
            if (cancelled || rollGenRef.current !== rollGen) return;
            finalizeSettled(active);
          },
        });
      } catch (error) {
        if (cancelled || rollGenRef.current !== rollGen) return;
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
  }, [request?.id, prefs, dismiss, finalizeSettled]);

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

  const uiMount =
    request && typeof document !== 'undefined'
      ? restDiceEngine.getUiMount()
      : null;

  if (!request || !uiMount) return null;

  const showHud = prefs.showRollHud && phase === 'rolling';
  const canDismiss = phase === 'settled';
  const showPresentation =
    canDismiss &&
    showResultUi &&
    presentation !== null &&
    (prefs.cinematicReveal ? prefs.showResultBelow : true);

  return createPortal(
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
      {showHud ? (
        <div className="rest-dice-bounce-hud">
          {request.label ? (
            <p className="rest-dice-bounce-label">{request.label}</p>
          ) : null}
          <p className="rest-dice-bounce-status">Rolling…</p>
        </div>
      ) : null}
      {showPresentation && presentation ? (
        <>
          <RestDiceRevealGlow visible />
          <RestDiceRevealOverlay presentation={presentation} visible />
        </>
      ) : null}
      {canDismiss ? (
        <>
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="rest-dice-bounce-dismiss-btn"
            aria-label="Dismiss roll"
            onClick={event => {
              event.stopPropagation();
              dismiss();
            }}
          >
            <X className="size-4" aria-hidden />
          </Button>
          <p className="rest-dice-bounce-dismiss-hint">
            Click anywhere · Enter · Space · Esc
          </p>
        </>
      ) : null}
    </div>,
    uiMount
  );
}
