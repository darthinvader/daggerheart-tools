import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { DOWNTIME_CATEGORY_MAP } from './constants';
import type { DowntimeMove } from './types';

interface DowntimeMoveCardProps {
  move: DowntimeMove;
  onSelect: () => void;
}

export function DowntimeMoveCard({ move, onSelect }: DowntimeMoveCardProps) {
  const category = DOWNTIME_CATEGORY_MAP[move.category];

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-base">{move.name}</CardTitle>
          <Badge variant="outline">
            <category.icon className="size-4" /> {category.label}
          </Badge>
        </div>
        <CardDescription className="line-clamp-3">
          {move.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex items-center justify-between">
        {move.longRestOnly ? (
          <span className="text-muted-foreground text-sm">Long rest</span>
        ) : null}
        <Button size="sm" onClick={onSelect}>
          Log project work
        </Button>
      </CardContent>
    </Card>
  );
}
