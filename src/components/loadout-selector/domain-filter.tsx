import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DomainIcons, ICON_SIZE_MD } from '@/lib/icons';
import { DOMAIN_COLORS } from '@/lib/schemas/loadout';
import { cn } from '@/lib/utils';

interface DomainFilterProps {
  domains: string[];
  selectedDomains: string[];
  onToggle: (domain: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  label?: string;
  compact?: boolean;
  iconOnly?: boolean;
}

function DomainFilterActions({
  compact,
  onSelectAll,
  onClearAll,
}: {
  compact?: boolean;
  onSelectAll: () => void;
  onClearAll: () => void;
}) {
  if (compact) {
    return (
      <span className="domain-loadout-filter-row-actions">
        <button type="button" onClick={onSelectAll}>
          All
        </button>
        <span aria-hidden>·</span>
        <button type="button" onClick={onClearAll}>
          Clear
        </button>
      </span>
    );
  }

  return (
    <div className="flex gap-2">
      <Button variant="ghost" size="sm" onClick={onSelectAll}>
        Select All
      </Button>
      <Button variant="ghost" size="sm" onClick={onClearAll}>
        Clear
      </Button>
    </div>
  );
}

export function DomainFilter({
  domains,
  selectedDomains,
  onToggle,
  onSelectAll,
  onClearAll,
  label = 'Filter by Domain',
  compact = false,
  iconOnly = false,
}: DomainFilterProps) {
  const chips = domains.map(domain => {
    const isSelected = selectedDomains.includes(domain);
    const colorClass = DOMAIN_COLORS[domain] ?? 'text-foreground';
    const DomainIcon = DomainIcons[domain];

    return (
      <Badge
        key={domain}
        variant={isSelected ? 'default' : 'outline'}
        className={cn(
          compact
            ? 'domain-loadout-domain-chip cursor-pointer tabular-nums'
            : 'cursor-pointer transition-all hover:opacity-80',
          !isSelected && colorClass
        )}
        role="button"
        tabIndex={0}
        title={domain}
        onClick={() => onToggle(domain)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onToggle(domain);
          }
        }}
      >
        {DomainIcon ? (
          <DomainIcon
            size={compact ? 12 : ICON_SIZE_MD}
            className={cn('shrink-0', !compact && 'mr-1 inline-block')}
            aria-hidden
          />
        ) : null}
        {iconOnly ? (
          <span className="sr-only">{domain}</span>
        ) : (
          <span>{domain}</span>
        )}
      </Badge>
    );
  });

  if (compact) {
    return (
      <div className="domain-loadout-filter-row">
        <div className="domain-loadout-filter-row-head">
          <span className="domain-loadout-filter-row-label">{label}</span>
          <DomainFilterActions
            compact
            onSelectAll={onSelectAll}
            onClearAll={onClearAll}
          />
        </div>
        <div className="domain-loadout-filter-row-chips">{chips}</div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <DomainFilterActions
          onSelectAll={onSelectAll}
          onClearAll={onClearAll}
        />
      </div>
      <div className="flex flex-wrap gap-2">{chips}</div>
    </div>
  );
}
