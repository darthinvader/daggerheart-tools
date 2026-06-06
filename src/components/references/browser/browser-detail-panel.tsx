import { Copy, X } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { copyToClipboard } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface BrowserDetailPanelProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onClose?: () => void;
  children: React.ReactNode;
  className?: string;
  copyText?: string;
  copyLabel?: string;
  /** Extra action buttons rendered in the header bar between copy and close */
  headerActions?: React.ReactNode;
  /** Whether to show the close button. Defaults to true when onClose is provided. */
  showClose?: boolean;
}

/**
 * Right-side detail panel for the browser split-pane layout.
 *
 * Improvements over previous version:
 * - Copy-to-clipboard button in header (for stat blocks)
 * - Cleaner header layout with better spacing
 * - Scrollable content with proper padding
 * - Gradient header option via divTitle prop support
 */
export function BrowserDetailPanel({
  title,
  subtitle,
  onClose,
  children,
  className,
  copyText,
  copyLabel = 'Copy',
  headerActions,
  showClose = true,
}: BrowserDetailPanelProps) {
  const handleCopy = React.useCallback(() => {
    if (copyText) {
      void copyToClipboard(copyText, 'Copied to clipboard');
    }
  }, [copyText]);

  return (
    <div
      className={cn('bg-background flex min-h-0 flex-1 flex-col', className)}
    >
      {/* Header */}
      <div className="flex shrink-0 items-start justify-between gap-3 border-b px-4 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-base leading-snug font-semibold">{title}</h2>
          {subtitle && (
            <p className="text-muted-foreground mt-0.5 text-xs">{subtitle}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {copyText && (
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={handleCopy}
              title={copyLabel}
            >
              <Copy className="size-3.5" />
            </Button>
          )}
          {headerActions}
          {onClose && showClose && (
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={onClose}
              aria-label="Close detail"
            >
              <X className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        {children}
      </div>
    </div>
  );
}
