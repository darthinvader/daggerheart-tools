import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface RosterColumnProps {
  title: string;
  icon: React.ReactNode;
  count: number;
  emptyText: string;
  emptyAction?: {
    label: string;
    onClick: () => void;
  };
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  tone?: 'blue' | 'rose' | 'neutral';
}

const TONE_STRIPE: Record<NonNullable<RosterColumnProps['tone']>, string> = {
  blue: 'bg-blue-500',
  rose: 'bg-rose-500',
  neutral: 'bg-muted-foreground/35',
};

export function RosterColumn({
  title,
  icon,
  count,
  emptyText,
  emptyAction,
  children,
  className,
  headerClassName,
  tone = 'neutral',
}: RosterColumnProps) {
  return (
    <Card
      className={cn(
        'battle-roster-panel flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border shadow-none',
        className
      )}
    >
      <CardHeader
        className={cn(
          'battle-roster-panel__header flex-none border-b px-2.5 py-1.5',
          headerClassName
        )}
      >
        <CardTitle className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide uppercase">
          <span className="text-muted-foreground flex min-w-0 items-center gap-1.5">
            <span
              className={cn(
                'h-3.5 w-0.5 shrink-0 rounded-full',
                TONE_STRIPE[tone]
              )}
              aria-hidden
            />
            <span className="shrink-0 [&_svg]:size-3.5">{icon}</span>
            <span className="truncate">{title}</span>
          </span>
          <Badge
            variant="secondary"
            className="h-5 px-1.5 text-[10px] tabular-nums"
          >
            {count}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-1.5 p-2">
            {count === 0 ? (
              <div className="flex flex-col items-center py-8 text-center">
                <div className="bg-muted/50 text-muted-foreground mb-2 flex size-9 items-center justify-center rounded-md [&_svg]:size-4">
                  {icon}
                </div>
                <p className="text-muted-foreground text-xs font-medium">
                  {emptyText}
                </p>
                {emptyAction ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 h-7 text-xs"
                    onClick={emptyAction.onClick}
                  >
                    {emptyAction.label}
                  </Button>
                ) : null}
              </div>
            ) : (
              children
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
