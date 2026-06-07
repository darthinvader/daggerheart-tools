import { Copy } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { cn, copyToClipboard } from '@/lib/utils';

interface BrowserDetailPanelProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onClose?: () => void;
  children: React.ReactNode;
  className?: string;
  copyText?: string;
  copyLabel?: string;
  headerActions?: React.ReactNode;
  showClose?: boolean;
  /** Meta chips rendered below title (tier, role, domain, etc.) */
  meta?: React.ReactNode;
}

export function BrowserDetailPanel({
  title,
  subtitle,
  children,
  className,
  copyText,
  copyLabel = 'Copy',
  headerActions,
  meta,
}: BrowserDetailPanelProps) {
  const handleCopy = React.useCallback(() => {
    if (copyText) {
      void copyToClipboard(copyText, 'Copied to clipboard');
    }
  }, [copyText]);

  return (
    <div
      className={cn(
        'bg-muted/20 flex min-h-0 flex-1 flex-col border-l',
        className
      )}
    >
      <div className="bg-background shrink-0 border-b px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="truncate text-lg leading-tight font-semibold tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-muted-foreground truncate text-xs">
                {subtitle}
              </p>
            )}
            {meta && <div className="pt-1">{meta}</div>}
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {copyText && (
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={handleCopy}
                title={copyLabel}
              >
                <Copy className="size-3.5" />
              </Button>
            )}
            {headerActions}
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
        {children}
      </div>
    </div>
  );
}
