import { ChevronDown, ChevronUp, LayoutGrid, Minus } from 'lucide-react';
import {
  createContext,
  type DragEvent,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';
import { cn } from '@/lib/utils';

import { useCombatPanelShelveState } from './combat-item-collapse-context';
import type { CombatItemReorderProps } from './combat-item-order-context';

const DRAG_MIME = 'text/combat-item-key';
const DRAG_SEP = '|';

type DragContextValue = {
  draggingKey: string | null;
  draggingPanelId: CombatPanelId | null;
  dropTargetKey: string | null;
  setDragState: (panelId: CombatPanelId | null, key: string | null) => void;
  setDropTargetKey: (key: string | null) => void;
};

const DragContext = createContext<DragContextValue | null>(null);

export function CombatItemDragProvider({ children }: { children: ReactNode }) {
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [draggingPanelId, setDraggingPanelId] = useState<CombatPanelId | null>(
    null
  );
  const [dropTargetKey, setDropTargetKey] = useState<string | null>(null);

  const setDragState = useCallback(
    (panelId: CombatPanelId | null, key: string | null) => {
      setDraggingPanelId(panelId);
      setDraggingKey(key);
      if (!key) setDropTargetKey(null);
    },
    []
  );

  const value = useMemo(
    () => ({
      draggingKey,
      draggingPanelId,
      dropTargetKey,
      setDragState,
      setDropTargetKey,
    }),
    [draggingKey, draggingPanelId, dropTargetKey, setDragState]
  );

  return <DragContext.Provider value={value}>{children}</DragContext.Provider>;
}

export function encodeCombatItemDrag(
  panelId: CombatPanelId,
  itemKey: string
): string {
  return `${panelId}${DRAG_SEP}${itemKey}`;
}

export function parseCombatItemDrag(
  payload: string
): { panelId: CombatPanelId; itemKey: string } | null {
  const sep = payload.indexOf(DRAG_SEP);
  if (sep <= 0) return null;
  const panelId = payload.slice(0, sep) as CombatPanelId;
  const itemKey = payload.slice(sep + 1);
  if (!panelId || !itemKey) return null;
  return { panelId, itemKey };
}

export function readCombatItemDragKey(
  dataTransfer: DataTransfer,
  expectedPanelId?: CombatPanelId | null
): string | null {
  const raw = dataTransfer.getData(DRAG_MIME);
  if (!raw) return null;
  const parsed = parseCombatItemDrag(raw);
  if (parsed) {
    if (expectedPanelId && parsed.panelId !== expectedPanelId) return null;
    return parsed.itemKey;
  }
  if (expectedPanelId) return null;
  return raw;
}

/** True while any in-panel item reorder drag is active (blocks panel chrome side effects). */
export function useIsCombatItemDragging(): boolean {
  const dragCtx = useContext(DragContext);
  return Boolean(dragCtx?.draggingKey);
}

type CombatItemReorderRailProps = Pick<
  CombatItemReorderProps,
  | 'reorderable'
  | 'orderIndex'
  | 'canMoveUp'
  | 'canMoveDown'
  | 'onMoveUp'
  | 'onMoveDown'
  | 'dragItemKey'
> & {
  title: string;
  className?: string;
};

/** Slim grip / index / step controls — sits inside the row, not a separate bar. */
export function CombatItemReorderRail({
  reorderable,
  orderIndex,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  dragItemKey,
  title,
  className,
}: CombatItemReorderRailProps) {
  const dragCtx = useContext(DragContext);
  const { panelId } = useCombatPanelShelveState();

  if (!reorderable || orderIndex == null) return null;

  return (
    <div className={cn('combat-item-reorder-rail', className)}>
      <button
        type="button"
        className="combat-item-reorder-grip"
        draggable
        aria-label={`Drag ${title}`}
        onDragStart={event => {
          if (!dragItemKey || !panelId) return;
          event.stopPropagation();
          event.dataTransfer.setData(
            DRAG_MIME,
            encodeCombatItemDrag(panelId, dragItemKey)
          );
          event.dataTransfer.effectAllowed = 'move';
          dragCtx?.setDragState(panelId, dragItemKey);
        }}
        onDragEnd={event => {
          event.stopPropagation();
          dragCtx?.setDragState(null, null);
        }}
      >
        <LayoutGrid className="size-3 shrink-0" aria-hidden />
      </button>
      <div className="combat-item-reorder-steps">
        <button
          type="button"
          className="combat-item-reorder-step"
          aria-label={`Move ${title} up`}
          disabled={!canMoveUp}
          onClick={event => {
            event.stopPropagation();
            onMoveUp?.();
          }}
        >
          <ChevronUp className="size-3" aria-hidden />
        </button>
        <span
          className="combat-item-reorder-index"
          aria-label={`Position ${orderIndex}`}
        >
          {orderIndex}
        </span>
        <button
          type="button"
          className="combat-item-reorder-step"
          aria-label={`Move ${title} down`}
          disabled={!canMoveDown}
          onClick={event => {
            event.stopPropagation();
            onMoveDown?.();
          }}
        >
          <ChevronDown className="size-3" aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function CombatItemMinimizeButton({
  label,
  onClick,
  className,
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cn('combat-item-minimize-btn', className)}
      aria-label={`Minimize ${label}`}
      onClick={event => {
        event.stopPropagation();
        onClick();
      }}
    >
      <Minus className="size-3 shrink-0" aria-hidden />
    </button>
  );
}

interface RowDragFlags {
  dragInThisPanel: boolean;
  isDragging: boolean;
  isDropTarget: boolean;
}

function resolveRowDragFlags(
  dragCtx: DragContextValue | null,
  panelId: CombatPanelId | undefined,
  reorderable: boolean | undefined,
  itemKey: string | undefined
): RowDragFlags {
  const dragInThisPanel =
    Boolean(panelId) &&
    dragCtx?.draggingPanelId === panelId &&
    Boolean(dragCtx?.draggingKey);

  const isDragging =
    Boolean(itemKey) &&
    dragCtx?.draggingKey === itemKey &&
    Boolean(reorderable);
  const isDropTarget = Boolean(
    itemKey &&
    reorderable &&
    dragInThisPanel &&
    dragCtx?.dropTargetKey === itemKey &&
    dragCtx?.draggingKey !== itemKey
  );

  return { dragInThisPanel, isDragging, isDropTarget };
}

function isActivePanelDrag(
  dragCtx: DragContextValue | null,
  panelId: CombatPanelId | undefined,
  reorderable: boolean | undefined
): dragCtx is DragContextValue {
  return Boolean(
    reorderable &&
    panelId &&
    dragCtx?.draggingKey &&
    dragCtx.draggingPanelId === panelId
  );
}

export function useCombatItemRowDrag(
  reorderable: boolean | undefined,
  itemKey: string | undefined,
  onDragReorderFrom?: (fromKey: string) => void
) {
  const dragCtx = useContext(DragContext);
  const { panelId: rawPanelId } = useCombatPanelShelveState();
  const panelId = rawPanelId ?? undefined;

  const { dragInThisPanel, isDragging, isDropTarget } = resolveRowDragFlags(
    dragCtx,
    panelId,
    reorderable,
    itemKey
  );

  const onDragOver = useCallback(
    (event: DragEvent) => {
      if (!itemKey || !isActivePanelDrag(dragCtx, panelId, reorderable)) return;
      if (dragCtx.draggingKey === itemKey) return;
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = 'move';
      dragCtx.setDropTargetKey(itemKey);
    },
    [dragCtx, itemKey, panelId, reorderable]
  );

  const onDragLeave = useCallback(
    (event: DragEvent) => {
      if (!dragCtx || !itemKey) return;
      const related = event.relatedTarget;
      if (related instanceof Node && event.currentTarget.contains(related)) {
        return;
      }
      if (dragCtx.dropTargetKey === itemKey) {
        dragCtx.setDropTargetKey(null);
      }
    },
    [dragCtx, itemKey]
  );

  const onDrop = useCallback(
    (event: DragEvent) => {
      if (!onDragReorderFrom) return;
      if (!isActivePanelDrag(dragCtx, panelId, reorderable)) return;
      event.preventDefault();
      event.stopPropagation();
      const fromKey = readCombatItemDragKey(event.dataTransfer, panelId);
      dragCtx.setDragState(null, null);
      if (fromKey) onDragReorderFrom(fromKey);
    },
    [dragCtx, onDragReorderFrom, panelId, reorderable]
  );

  const rowClassName = cn(
    isDragging && 'combat-item-drag-source',
    isDropTarget && 'combat-item-drop-target'
  );

  return {
    rowClassName,
    onDragOver,
    onDragLeave,
    onDrop,
    isDragging,
    isDropTarget,
    isListDragging: dragInThisPanel,
  };
}

/** Drag hint / list chrome — only for the panel where the drag started. */
export function useCombatListDragging(): boolean {
  const dragCtx = useContext(DragContext);
  const { panelId } = useCombatPanelShelveState();
  return (
    Boolean(panelId) &&
    dragCtx?.draggingPanelId === panelId &&
    Boolean(dragCtx?.draggingKey)
  );
}
