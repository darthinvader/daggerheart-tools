import {
  createContext,
  type CSSProperties,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

export type CombatCellDensity = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

function densityRank(density: CombatCellDensity): number {
  return { xs: 0, sm: 1, md: 2, lg: 3, xl: 4 }[density];
}

function rankToDensity(rank: number): CombatCellDensity {
  const tiers: CombatCellDensity[] = ['xs', 'sm', 'md', 'lg', 'xl'];
  return tiers[Math.min(tiers.length - 1, Math.max(0, rank))];
}

function gridAreaFloor(gridW: number, gridH: number): CombatCellDensity {
  const area = gridW * gridH;
  if (area >= 96) return 'lg';
  if (area >= 48) return 'md';
  if (area >= 24) return 'sm';
  return 'xs';
}

function gridHeightFloor(gridH: number): CombatCellDensity {
  if (gridH >= 24) return 'xl';
  if (gridH >= 16) return 'lg';
  if (gridH >= 8) return 'md';
  if (gridH >= 4) return 'sm';
  return 'xs';
}

function measureDensity(
  width: number,
  height: number,
  gridW: number,
  gridH: number
): CombatCellDensity {
  let pixel: CombatCellDensity;
  if (width < 88 || height < 56) pixel = 'xs';
  else if (width < 140 || height < 92) pixel = 'sm';
  else if (width < 240 || height < 140) pixel = 'md';
  else if (width < 360 || height < 200) pixel = 'lg';
  else pixel = 'xl';

  const areaFloor = gridAreaFloor(gridW, gridH);
  const heightFloor = gridHeightFloor(gridH);
  return rankToDensity(
    Math.max(
      densityRank(pixel),
      densityRank(areaFloor),
      densityRank(heightFloor)
    )
  );
}

const CombatCellContext = createContext<CombatCellDensity>('md');

export function useCombatCellDensity(): CombatCellDensity {
  return useContext(CombatCellContext);
}

interface CombatCellShellProps {
  children: ReactNode;
  gridW: number;
  gridH: number;
  className?: string;
  /** When set, overrides density-based --combat-cell-gap / row-gap */
  contentGapPx?: number;
  /** Locked panel body font size (px) — only from sheet / per-panel settings */
  fontSizePx?: number;
}

/** Measures the real panel body and exposes pixel-based density for responsive combat UI. */
export function CombatCellShell({
  children,
  gridW,
  gridH,
  className,
  contentGapPx,
  fontSizePx,
}: CombatCellShellProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [density, setDensity] = useState<CombatCellDensity>('md');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      setDensity(measureDensity(width, height, gridW, gridH));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [gridW, gridH]);

  const isGridTall = gridH >= 6;
  const isGridWide = gridW >= 6;

  return (
    <CombatCellContext.Provider value={density}>
      <div
        ref={ref}
        className={cn('combat-cell-shell', `combat-cell-${density}`, className)}
        data-combat-density={density}
        data-grid-w={gridW}
        data-grid-h={gridH}
        data-grid-area={gridW * gridH}
        data-grid-tall={isGridTall ? '' : undefined}
        data-grid-wide={isGridWide ? '' : undefined}
        data-custom-gap={contentGapPx !== undefined ? '' : undefined}
        style={
          {
            ...(contentGapPx !== undefined
              ? {
                  '--combat-cell-gap': `${contentGapPx}px`,
                  '--combat-cell-row-gap': `${contentGapPx}px`,
                }
              : {}),
            ...(fontSizePx !== undefined
              ? {
                  fontSize: `${fontSizePx}px`,
                  '--combat-panel-font-base': `${fontSizePx}px`,
                }
              : {}),
          } as CSSProperties
        }
      >
        {children}
      </div>
    </CombatCellContext.Provider>
  );
}
