import {
  DetailBody,
  DetailList,
  DetailMeta,
  DetailProse,
  DetailSection,
  getGmMoveCategoryTooltip,
  MetaBadge,
} from '@/components/references/browser';
import type { GMMove } from '@/lib/data/gm-moves';

import { categoryColors, categoryLabels, categoryWhenToUse } from './constants';

export function GMMoveDetailMeta({ move }: { move: GMMove }) {
  return (
    <DetailMeta>
      <MetaBadge
        hint={getGmMoveCategoryTooltip(move.category)}
        variant="outline"
        className={categoryColors[move.category]}
      >
        {categoryLabels[move.category]} Move
      </MetaBadge>
    </DetailMeta>
  );
}

export function GMMoveDetail({ move }: { move: GMMove }) {
  return (
    <DetailBody>
      <DetailSection title="Description">
        <DetailProse>{move.description}</DetailProse>
      </DetailSection>

      <DetailSection title="When to use">
        <DetailProse>{categoryWhenToUse[move.category]}</DetailProse>
      </DetailSection>

      {move.examples && move.examples.length > 0 && (
        <DetailSection title="Examples">
          <DetailList items={move.examples} />
        </DetailSection>
      )}
    </DetailBody>
  );
}
