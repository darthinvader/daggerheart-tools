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
  const toneHeaderClass = {
    blue: 'from-blue-500/10 to-background border-blue-500/15',
    rose: 'from-rose-500/10 to-background border-rose-500/15',
    neutral: 'from-muted/40 to-background',
  }[tone];

  return (
    <Card
      className={cn(
        'battle-roster-panel border-border/70 flex h-[calc(100vh-260px)] min-h-[28rem] flex-col overflow-hidden shadow-sm',
        className
      )}
    >
      <CardHeader
        className={cn(
          'flex-none border-b bg-gradient-to-r py-3',
          toneHeaderClass,
          headerClassName
        )}
      >
        <CardTitle className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2">
            {icon}
            {title}
          </span>
          <Badge variant="secondary" className="text-xs tabular-nums">
            {count}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full">
          <div className="space-y-2 p-3">
            {count === 0 ? (
              <div className="flex flex-col items-center py-10 text-center">
                <div className="bg-muted mb-3 flex size-12 items-center justify-center rounded-full">
                  {icon}
                </div>
                <p className="text-muted-foreground text-sm font-medium">
                  {emptyText}
                </p>
                {emptyAction && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={emptyAction.onClick}
                  >
                    {emptyAction.label}
                  </Button>
                )}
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
