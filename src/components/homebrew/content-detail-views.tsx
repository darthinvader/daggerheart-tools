/**
 * Shared Content Detail Views (shell).
 *
 * Renders the appropriate detail view based on `contentType`. Per-domain
 * view modules live in the `content-detail-*` siblings; shared helpers
 * (level colors, threshold formatting, SafeDetail, GenericDetail) live in
 * `content-detail-shared.ts`. Used by both the Official Content Browser
 * and the Homebrew View Dialog.
 */
import type { Adversary } from '@/lib/schemas/adversaries';
import type { DomainCard } from '@/lib/schemas/domains';
import type { Environment } from '@/lib/schemas/environments';
import type { HomebrewContentType } from '@/lib/schemas/homebrew';

import {
  AdversaryDetail,
  EnvironmentDetail,
} from './content-detail-adversary-environment';
import {
  AncestryDetail,
  CommunityDetail,
} from './content-detail-ancestry-community';
import {
  ClassDetail,
  DomainCardDetail,
  SubclassDetail,
} from './content-detail-domain-class';
import { EquipmentDetail, ItemDetail } from './content-detail-equipment-item';
import { GenericDetail, SafeDetail } from './content-detail-shared';

export { formatThresholds, levelColors } from './content-detail-shared';
export {
  AncestryDetail,
  CommunityDetail,
} from './content-detail-ancestry-community';
export {
  AdversaryDetail,
  EnvironmentDetail,
} from './content-detail-adversary-environment';
export {
  ClassDetail,
  DomainCardDetail,
  SubclassDetail,
} from './content-detail-domain-class';
export { EquipmentDetail, ItemDetail } from './content-detail-equipment-item';

export interface ContentDetailProps {
  contentType: HomebrewContentType;
  rawData: unknown;
}

export function ContentDetail({ contentType, rawData }: ContentDetailProps) {
  switch (contentType) {
    case 'adversary':
      return (
        <SafeDetail data={rawData} label="adversary">
          <AdversaryDetail adv={rawData as Adversary} />
        </SafeDetail>
      );
    case 'environment':
      return (
        <SafeDetail data={rawData} label="environment">
          <EnvironmentDetail env={rawData as Environment} />
        </SafeDetail>
      );
    case 'domain_card':
      return (
        <SafeDetail data={rawData} label="domain card">
          <DomainCardDetail card={rawData as DomainCard} />
        </SafeDetail>
      );
    case 'class':
      return (
        <SafeDetail data={rawData} label="class">
          <ClassDetail raw={rawData} />
        </SafeDetail>
      );
    case 'subclass':
      return (
        <SafeDetail data={rawData} label="subclass">
          <SubclassDetail raw={rawData} />
        </SafeDetail>
      );
    case 'ancestry':
      return (
        <SafeDetail data={rawData} label="ancestry">
          <AncestryDetail raw={rawData} />
        </SafeDetail>
      );
    case 'community':
      return (
        <SafeDetail data={rawData} label="community">
          <CommunityDetail raw={rawData} />
        </SafeDetail>
      );
    case 'equipment':
      return (
        <SafeDetail data={rawData} label="equipment">
          <EquipmentDetail raw={rawData} />
        </SafeDetail>
      );
    case 'item':
      return (
        <SafeDetail data={rawData} label="item">
          <ItemDetail raw={rawData} />
        </SafeDetail>
      );
    default:
      return <GenericDetail raw={rawData} />;
  }
}
