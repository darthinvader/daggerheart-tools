import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface PrimaryStatProps {
  icon: React.ReactNode;
  value: number;
  max: number;
  label: string;
  tooltip: string;
  colorClass: string;
  borderClass: string;
}

export function PrimaryStat({
  icon,
  value,
  max,
  label,
  tooltip,
  colorClass,
  borderClass,
}: PrimaryStatProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'cursor-help rounded-lg border-2 bg-gradient-to-b p-3 text-center',
              borderClass
            )}
          >
            <div className="mx-auto mb-1 flex size-4 items-center justify-center [&>svg]:size-4 [&>svg]:shrink-0">
              {icon}
            </div>
            <p className={cn('text-2xl font-bold', colorClass)}>{value}</p>
            <p className="text-muted-foreground text-xs">
              {label} / {max}
            </p>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface SecondaryStatProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  tooltip: string;
  colorClass: string;
  bgClass: string;
}

export function SecondaryStat({
  icon,
  value,
  label,
  tooltip,
  colorClass,
  bgClass,
}: SecondaryStatProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'cursor-help rounded-lg border bg-gradient-to-b p-2 text-center',
              bgClass
            )}
          >
            <div className="mx-auto mb-0.5 flex size-3.5 items-center justify-center [&>svg]:size-3.5 [&>svg]:shrink-0">
              {icon}
            </div>
            <p className={cn('text-lg font-bold', colorClass)}>{value}</p>
            <p className="text-muted-foreground text-[10px]">{label}</p>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
