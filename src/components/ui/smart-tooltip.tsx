import * as React from 'react';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCoarsePointer } from '@/hooks/use-coarse-pointer';
import { cn } from '@/lib/utils';

type Side = 'top' | 'right' | 'bottom' | 'left';

const TOOLTIP_CONTENT_CLASS =
  'max-w-[11rem] px-2 py-1 text-[10px] leading-snug text-balance';

const POPOVER_CONTENT_CLASS =
  'bg-foreground text-background w-auto max-w-[calc(100vw-32px)] border-0 p-2 text-xs';

interface SmartTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: Side;
  className?: string;
  asChild?: boolean;
}

type EventHandlerProps = {
  onPointerEnter?: React.PointerEventHandler;
  onFocus?: React.FocusEventHandler;
  title?: string;
};

function chainHandler<E>(
  existing: ((event: E) => void) | undefined,
  next: (event: E) => void
): (event: E) => void {
  return event => {
    existing?.(event);
    next(event);
  };
}

function LazyTooltipShell({
  children,
  content,
  side,
  className,
  asChild,
  nativeHint,
}: SmartTooltipProps & { nativeHint?: string }) {
  const [active, setActive] = React.useState(false);
  const arm = React.useCallback(() => setActive(true), []);

  if (!active) {
    if (asChild && React.isValidElement<EventHandlerProps>(children)) {
      return React.cloneElement(children, {
        onPointerEnter: chainHandler(children.props.onPointerEnter, arm),
        onFocus: chainHandler(children.props.onFocus, arm),
        title: nativeHint ?? children.props.title,
      });
    }

    return (
      <span
        className="inline"
        onPointerEnter={arm}
        onFocus={arm}
        title={nativeHint}
      >
        {children}
      </span>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild={asChild}>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        sideOffset={4}
        className={cn(TOOLTIP_CONTENT_CLASS, className)}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  );
}

/**
 * Tooltip for desktop and popover for touch.
 * Desktop: Radix mounts only after hover/focus to avoid hundreds of instances
 * in virtual lists (prevents useInsertionEffect render storms).
 */
export function SmartTooltip({
  children,
  content,
  side = 'top',
  className,
  asChild = true,
}: SmartTooltipProps) {
  const isTouch = useCoarsePointer();
  const nativeHint = typeof content === 'string' ? content : undefined;

  if (isTouch) {
    const handleTriggerClick = (e: React.MouseEvent) => {
      e.stopPropagation();
    };

    return (
      <Popover>
        <PopoverTrigger asChild={asChild} onClick={handleTriggerClick}>
          {children}
        </PopoverTrigger>
        <PopoverContent
          side={side}
          collisionPadding={16}
          className={cn(POPOVER_CONTENT_CLASS, className)}
          onClick={e => e.stopPropagation()}
        >
          {content}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <LazyTooltipShell
      content={content}
      side={side}
      className={className}
      asChild={asChild}
      nativeHint={nativeHint}
    >
      {children}
    </LazyTooltipShell>
  );
}
