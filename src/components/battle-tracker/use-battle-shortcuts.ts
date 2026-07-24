/**
 * Global battle shortcuts — active while no dialog is open and focus is not
 * in a text field.
 *
 * F: +1 Fear · Shift+F: −1 Fear · T: tick all countdowns.
 */
import { useEffect, useRef } from 'react';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

export function useBattleShortcuts({
  onFearDelta,
  onTickCountdowns,
  enabled = true,
}: {
  onFearDelta: (delta: number) => void;
  onTickCountdowns: () => void;
  enabled?: boolean;
}) {
  // Keep latest handlers without rebinding the listener every render.
  const handlersRef = useRef({ onFearDelta, onTickCountdowns });
  useEffect(() => {
    handlersRef.current = { onFearDelta, onTickCountdowns };
  }, [onFearDelta, onTickCountdowns]);

  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handlersRef.current.onFearDelta(e.shiftKey ? -1 : 1);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        handlersRef.current.onTickCountdowns();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enabled]);
}
