import type { CSSProperties } from 'react';

import type { RestDiceRollPresentation } from '@/lib/character-sheet/rest-dice-presentation';
import { cn } from '@/lib/utils';

const DUST_COUNT = 14;

export function RestDiceRevealGlow({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div className="rest-dice-reveal-glow-ring" aria-hidden>
      <div className="rest-dice-reveal-glow" />
      <div className="rest-dice-reveal-dust">
        {Array.from({ length: DUST_COUNT }, (_, i) => (
          <span
            key={i}
            className="rest-dice-reveal-dust-particle"
            style={{ '--dust-i': i } as CSSProperties}
          />
        ))}
      </div>
      <div className="rest-dice-reveal-sparkles" aria-hidden />
    </div>
  );
}

function ModifierRow({
  modifiers,
}: {
  modifiers: RestDiceRollPresentation['lines'][number]['modifiers'];
}) {
  if (modifiers.length === 0) return null;
  return (
    <ul className="rest-dice-reveal-modifiers">
      {modifiers.map(mod => (
        <li key={`${mod.label}-${mod.amount}`} className="rest-dice-reveal-mod">
          <span className="rest-dice-reveal-mod-amount">+{mod.amount}</span>
          <span className="rest-dice-reveal-mod-label">{mod.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function RestDiceRevealOverlay({
  presentation,
  visible,
}: {
  presentation: RestDiceRollPresentation;
  visible: boolean;
}) {
  if (!visible) return null;

  const multi = presentation.lines.length > 1;

  return (
    <div className="rest-dice-reveal-caption" aria-hidden={!visible}>
      {presentation.headline ? (
        <p className="rest-dice-reveal-label">{presentation.headline}</p>
      ) : null}
      <div
        className={cn(
          'rest-dice-reveal-lines',
          multi && 'rest-dice-reveal-lines-multi'
        )}
      >
        {presentation.lines.map((line, index) => (
          <div
            key={`${line.sublabel ?? 'line'}-${index}`}
            className="rest-dice-reveal-line"
          >
            {line.sublabel ? (
              <p className="rest-dice-reveal-sublabel">{line.sublabel}</p>
            ) : null}
            <div className="rest-dice-reveal-roll-stack">
              <span className="rest-dice-reveal-die-label">Rolled</span>
              <p className="rest-dice-reveal-die">{line.diceRoll}</p>
            </div>
            <ModifierRow modifiers={line.modifiers} />
            {line.modifiers.length > 0 ? (
              <div className="rest-dice-reveal-eq" aria-hidden>
                =
              </div>
            ) : null}
            <div className="rest-dice-reveal-total-stack">
              {line.modifiers.length > 0 ? (
                <span className="rest-dice-reveal-total-label">Total</span>
              ) : null}
              <p className="rest-dice-reveal-total">{line.total}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
