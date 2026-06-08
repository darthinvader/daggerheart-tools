import { useEffect } from 'react';

import { scrollToFlowZone } from './sheet-flow-layout';

/** Scroll to a flow zone after section content mounts (deep link ?zone=). */
export function useScrollToSectionZone(
  activeSection: string,
  activeZone?: string
) {
  useEffect(() => {
    if (!activeZone) return;

    let frame = 0;
    const scroll = () => scrollToFlowZone(activeZone);

    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(scroll);
    });

    return () => cancelAnimationFrame(frame);
  }, [activeSection, activeZone]);
}
