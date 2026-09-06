import {
  DetailBody,
  DetailMeta,
  DetailProse,
  DetailSection,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';
import { PickListRow } from '@/components/shared/pick-split-pane/pick-split-pane';
import type { Ancestry } from '@/lib/schemas/identity';

interface AncestryRowProps {
  ancestry: Ancestry;
  isSelected: boolean;
  onSelect: (ancestry: Ancestry) => void;
}

/** Compact list row — click selects and focuses the detail panel. */
export function AncestryRow({
  ancestry,
  isSelected,
  onSelect,
}: AncestryRowProps) {
  return (
    <PickListRow selected={isSelected} onClick={() => onSelect(ancestry)}>
      <span className="block truncate text-sm font-medium">
        {ancestry.name}
      </span>
      <span className="text-muted-foreground block truncate text-xs">
        {ancestry.heightRange} · {ancestry.lifespan}
      </span>
      <span className="mt-1 flex flex-wrap gap-1">
        <MetaBadge
          compact
          variant="outline"
          className="border-amber-500/40 text-amber-700 normal-case dark:text-amber-400"
        >
          {ancestry.primaryFeature.name}
        </MetaBadge>
        <MetaBadge
          compact
          variant="outline"
          className="border-blue-500/40 text-blue-700 normal-case dark:text-blue-400"
        >
          {ancestry.secondaryFeature.name}
        </MetaBadge>
      </span>
    </PickListRow>
  );
}

function FeatureCallout({
  tone,
  label,
  name,
  description,
}: {
  tone: 'amber' | 'blue';
  label: string;
  name: string;
  description: string;
}) {
  const tones = {
    amber:
      'border-amber-500/30 bg-amber-500/5 [&_h4]:text-amber-700 dark:[&_h4]:text-amber-300 [&_p]:text-amber-900/90 dark:[&_p]:text-amber-100/80',
    blue: 'border-blue-500/30 bg-blue-500/5 [&_h4]:text-blue-700 dark:[&_h4]:text-blue-300 [&_p]:text-blue-900/90 dark:[&_p]:text-blue-100/80',
  } as const;
  return (
    <div className={`space-y-1 rounded-md border p-3 ${tones[tone]}`}>
      <p className="text-[10px] font-semibold tracking-wider uppercase opacity-70">
        {label}
      </p>
      <h4 className="text-sm font-semibold">{name}</h4>
      <p className="text-xs leading-relaxed">{description}</p>
    </div>
  );
}

/** Right-column detail for the selected ancestry. */
export function AncestryDetail({ ancestry }: { ancestry: Ancestry }) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">{ancestry.name}</h3>
        <DetailMeta>
          <MetaBadge variant="outline" hint="Typical adult height range">
            {ancestry.heightRange}
          </MetaBadge>
          <MetaBadge variant="outline" hint="Typical lifespan">
            {ancestry.lifespan}
          </MetaBadge>
        </DetailMeta>
      </div>
      <DetailBody>
        <DetailSection title="Overview">
          <DetailProse>{ancestry.description}</DetailProse>
        </DetailSection>
        {ancestry.physicalCharacteristics.length > 0 && (
          <DetailSection title="Physical Characteristics">
            <div className="flex flex-wrap gap-1.5">
              {ancestry.physicalCharacteristics.map(char => (
                <MetaBadge key={char} variant="secondary">
                  {char}
                </MetaBadge>
              ))}
            </div>
          </DetailSection>
        )}
        <DetailSection title="Features">
          <div className="grid gap-2 sm:grid-cols-2">
            <FeatureCallout
              tone="amber"
              label="Primary Feature"
              name={ancestry.primaryFeature.name}
              description={ancestry.primaryFeature.description}
            />
            <FeatureCallout
              tone="blue"
              label="Secondary Feature"
              name={ancestry.secondaryFeature.name}
              description={ancestry.secondaryFeature.description}
            />
          </div>
        </DetailSection>
      </DetailBody>
    </div>
  );
}
