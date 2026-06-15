import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

/** Panel layout tiers — each tier renders a different component tree. */
export type RestStudioLayout = 'sliver' | 'compact' | 'standard' | 'expansive';

/** Extreme aspect shapes — orthogonal to tier (portrait column vs wide strip). */
export type RestStudioShape = 'default' | 'portrait' | 'strip';

function measureRestLayout(width: number, height: number): RestStudioLayout {
  if (width < 210 || height < 170) return 'sliver';
  if (width < 300 || height < 260) return 'compact';
  if (width >= 360 && height >= 280) return 'expansive';
  return 'standard';
}

function measureRestShape(
  width: number,
  height: number,
  layout: RestStudioLayout
): RestStudioShape {
  if (layout === 'sliver') return 'default';
  const aspect = width / Math.max(height, 1);
  // Wide, shallow strip — prioritize horizontal density
  if (height <= 220 && aspect >= 1.55) return 'strip';
  // Tall, narrow column — prioritize vertical scroll + rows
  if (aspect <= 0.78 && height >= 240) return 'portrait';
  if (width <= 240 && height >= 320) return 'portrait';
  return 'default';
}

const RestStudioLayoutContext = createContext<RestStudioLayout>('standard');

const RestStudioShapeContext = createContext<RestStudioShape>('default');

export function useRestStudioLayout(): RestStudioLayout {
  return useContext(RestStudioLayoutContext);
}

export function useRestStudioShape(): RestStudioShape {
  return useContext(RestStudioShapeContext);
}

/** `flow` = mobile sheet zones (unbounded height — never use expansive split). */
export type RestStudioSurface = 'grid' | 'flow';

export function RestStudioMeasure({
  children,
  surface = 'grid',
}: {
  children: ReactNode;
  surface?: RestStudioSurface;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<RestStudioLayout>(
    surface === 'flow' ? 'compact' : 'standard'
  );
  const [shape, setShape] = useState<RestStudioShape>('default');
  const effectiveLayout = surface === 'flow' ? 'compact' : layout;

  useEffect(() => {
    if (surface === 'flow') return;

    const el = ref.current;
    if (!el) return;

    const shell = el.closest('.combat-cell-shell');
    const measureTarget = shell ?? el;

    const update = () => {
      const { width, height } = measureTarget.getBoundingClientRect();
      const nextLayout = measureRestLayout(width, height);
      setLayout(nextLayout);
      setShape(measureRestShape(width, height, nextLayout));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(measureTarget);
    return () => observer.disconnect();
  }, [surface]);

  return (
    <RestStudioLayoutContext.Provider value={effectiveLayout}>
      <RestStudioShapeContext.Provider
        value={surface === 'flow' ? 'default' : shape}
      >
        <div
          ref={ref}
          className={cn(
            'rest-studio-measure',
            surface === 'flow' && 'rest-studio-measure-flow'
          )}
          data-rest-surface={surface}
          data-rest-layout={layout}
          data-rest-shape={surface === 'flow' ? 'default' : shape}
        >
          {children}
        </div>
      </RestStudioShapeContext.Provider>
    </RestStudioLayoutContext.Provider>
  );
}
