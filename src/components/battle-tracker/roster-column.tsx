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
}: RosterColumnProps) {
  return (
    <Card
      className={cn(
        'flex h-[calc(100vh-220px)] min-h-[28rem] flex-col overflow-hidden',
        className
      )}
    >
      <CardHeader
        className={cn(
          'from-muted/40 to-background flex-none border-b bg-gradient-to-r py-3',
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
