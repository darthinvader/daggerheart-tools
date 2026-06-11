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

function measureRestLayout(width: number, height: number): RestStudioLayout {
  if (width < 210 || height < 170) return 'sliver';
  if (width < 300 || height < 260) return 'compact';
  if (width >= 360 && height >= 280) return 'expansive';
  return 'standard';
}

const RestStudioLayoutContext = createContext<RestStudioLayout>('standard');

export function useRestStudioLayout(): RestStudioLayout {
  return useContext(RestStudioLayoutContext);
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
  const effectiveLayout = surface === 'flow' ? 'compact' : layout;

  useEffect(() => {
    if (surface === 'flow') return;

    const el = ref.current;
    if (!el) return;

    const shell = el.closest('.combat-cell-shell');
    const measureTarget = shell ?? el;

    const update = () => {
      const { width, height } = measureTarget.getBoundingClientRect();
      setLayout(measureRestLayout(width, height));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(measureTarget);
    return () => observer.disconnect();
  }, [surface]);

  return (
    <RestStudioLayoutContext.Provider value={effectiveLayout}>
      <div
        ref={ref}
        className={cn(
          'rest-studio-measure',
          surface === 'flow' && 'rest-studio-measure-flow'
        )}
        data-rest-surface={surface}
        data-rest-layout={layout}
      >
        {children}
      </div>
    </RestStudioLayoutContext.Provider>
  );
}
