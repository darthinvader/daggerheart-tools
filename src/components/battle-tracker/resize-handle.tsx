import { GripVertical } from 'lucide-react';

import { cn } from '@/lib/utils';

interface ResizeHandleProps {
  /** Which side of the handle shows the divider border (the side the panel is on). */
  edge: 'left' | 'right';
  label: string;
  handleProps: {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
    onDoubleClick: () => void;
  };
}

/** Drag handle for resizable sidebars. Double-click resets to the default width. */
export function ResizeHandle({ edge, label, handleProps }: ResizeHandleProps) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      title={`${label} — drag to resize, double-click to reset`}
      className={cn(
        'group flex w-2 shrink-0 cursor-col-resize items-stretch justify-center',
        edge === 'left' ? 'border-l' : 'border-r'
      )}
      {...handleProps}
    >
      <GripVertical className="text-muted-foreground/50 group-hover:text-muted-foreground mt-2 size-3.5 shrink-0" />
    </div>
  );
}
