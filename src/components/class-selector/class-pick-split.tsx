import { Heart, HelpCircle, Shield, Sparkle, Swords } from 'lucide-react';

import {
  DetailBody,
  DetailMeta,
  DetailProse,
  DetailSection,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';
import {
  PickDetailPanel,
  PickDetailPlaceholder,
  PickListRow,
  PickSplitPane,
} from '@/components/shared/pick-split-pane/pick-split-pane';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { ALL_CLASSES } from '@/lib/data/classes';
import type { GameClass, GameSubclass } from '@/lib/data/classes/types';
import { ClassIcons, DomainIcons } from '@/lib/icons';
import { CLASS_COLORS } from '@/lib/schemas/class-selection';
import { DOMAIN_COLORS } from '@/lib/schemas/loadout';
import { cn } from '@/lib/utils';

import { SubclassPickerGrid } from './subclass-picker-grid';

function DomainChip({ domain }: { domain: string }) {
  const DomainIcon = DomainIcons[domain] ?? HelpCircle;
  return (
    <MetaBadge
      variant="outline"
      hint={`${domain} Domain — draw domain cards from this domain for your loadout`}
      className={cn('gap-1', DOMAIN_COLORS[domain])}
    >
      <DomainIcon className="size-3" /> {domain}
    </MetaBadge>
  );
}

function ClassRow({
  gameClass,
  isSelected,
  onSelect,
}: {
  gameClass: GameClass;
  isSelected: boolean;
  onSelect: (gameClass: GameClass) => void;
}) {
  const ClassIcon = ClassIcons[gameClass.name] ?? HelpCircle;
  const colorClass = CLASS_COLORS[gameClass.name] ?? 'text-foreground';

  return (
    <PickListRow selected={isSelected} onClick={() => onSelect(gameClass)}>
      <span className="flex items-center gap-1.5">
        <ClassIcon className={cn('size-4 shrink-0', colorClass)} />
        <span className={cn('truncate text-sm font-medium', colorClass)}>
          {gameClass.name}
        </span>
      </span>
      <span className="text-muted-foreground block truncate text-xs">
        {gameClass.domains.join(' · ')}
      </span>
      <span className="text-muted-foreground mt-0.5 flex items-center gap-2 text-[11px]">
        <span className="inline-flex items-center gap-0.5">
          <Heart className="size-3 text-red-500" />{' '}
          {gameClass.startingHitPoints}
        </span>
        <span className="inline-flex items-center gap-0.5">
          <Shield className="size-3" /> {gameClass.startingEvasion}
        </span>
      </span>
    </PickListRow>
  );
}

function ClassPickDetail({
  gameClass,
  selectedSubclass,
  onSubclassSelect,
}: {
  gameClass: GameClass;
  selectedSubclass: GameSubclass | undefined;
  onSubclassSelect: (className: string, subclass: GameSubclass) => void;
}) {
  const ClassIcon = ClassIcons[gameClass.name] ?? HelpCircle;
  const colorClass = CLASS_COLORS[gameClass.name] ?? 'text-foreground';

  return (
    <div
      key={gameClass.name}
      className="animate-in fade-in-0 slide-in-from-top-2 space-y-4 duration-200"
    >
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <ClassIcon className={cn('size-5', colorClass)} />
          <h3 className={cn('text-lg font-semibold', colorClass)}>
            {gameClass.name}
          </h3>
        </div>
        <DetailMeta>
          {gameClass.domains.map(domain => (
            <DomainChip key={domain} domain={domain} />
          ))}
          <MetaBadge
            variant="secondary"
            hint="Starting Hit Points — your initial health pool"
            className="gap-1"
          >
            <Heart className="size-3 text-red-500" />{' '}
            {gameClass.startingHitPoints} HP
          </MetaBadge>
          <MetaBadge
            variant="secondary"
            hint="Starting Evasion — the difficulty to hit you with attacks"
            className="gap-1"
          >
            <Shield className="size-3" /> {gameClass.startingEvasion} Evasion
          </MetaBadge>
        </DetailMeta>
      </div>

      <DetailBody>
        <DetailSection title="Overview">
          <DetailProse>{gameClass.description}</DetailProse>
        </DetailSection>

        {gameClass.hopeFeature && (
          <DetailSection title="Hope Feature">
            <div className="space-y-1 rounded-md border border-yellow-500/30 bg-yellow-500/5 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm font-semibold text-yellow-700 dark:text-yellow-300">
                  {gameClass.hopeFeature.name}
                </h4>
                <MetaBadge
                  variant="outline"
                  hint="Hope Cost — spend this much Hope to activate"
                  className="gap-1 border-amber-500/50 text-amber-700 dark:text-amber-400"
                >
                  <Sparkle className="size-3" />{' '}
                  {gameClass.hopeFeature.hopeCost} Hope
                </MetaBadge>
              </div>
              <p className="text-xs leading-relaxed text-yellow-900/90 dark:text-yellow-100/80">
                {gameClass.hopeFeature.description}
              </p>
            </div>
          </DetailSection>
        )}

        {(gameClass.classFeatures?.length ?? 0) > 0 && (
          <DetailSection title="Class Features">
            <div className="grid gap-1.5 sm:grid-cols-2">
              {gameClass.classFeatures.map(feature => (
                <SmartTooltip
                  key={feature.name}
                  side="bottom"
                  className="max-w-xs"
                  content={
                    <>
                      <p className="font-medium">{feature.name}</p>
                      <p className="mt-1 text-xs whitespace-pre-line">
                        {feature.description}
                      </p>
                    </>
                  }
                >
                  <div className="bg-muted/40 cursor-help rounded-md border px-2.5 py-1.5 text-xs">
                    <span className="font-medium">{feature.name}</span>
                    <span className="text-muted-foreground mt-0.5 line-clamp-2 block">
                      {feature.description}
                    </span>
                  </div>
                </SmartTooltip>
              ))}
            </div>
          </DetailSection>
        )}

        <DetailSection
          title={`Choose your ${gameClass.name} subclass`}
          className="border-primary/30 border-t pt-3"
        >
          <SubclassPickerGrid
            gameClass={gameClass}
            selectedSubclass={selectedSubclass}
            onSelect={onSubclassSelect}
            immediate
            showHeader={false}
          />
        </DetailSection>
      </DetailBody>
    </div>
  );
}

/**
 * Creation flow (single class, inline subclass pick): compact class rows on
 * the left, focused class detail + its subclass options on the right.
 * Clicking another class swaps the panel — selection is replace-on-click.
 */
export function ClassPickSplit({
  selectedClasses,
  selectedSubclasses,
  onClassSelect,
  onSubclassSelect,
}: {
  selectedClasses: GameClass[];
  selectedSubclasses: Map<string, GameSubclass>;
  onClassSelect: (gameClass: GameClass) => void;
  onSubclassSelect: (className: string, subclass: GameSubclass) => void;
}) {
  const focused = selectedClasses[selectedClasses.length - 1];
  const selectedNames = new Set(selectedClasses.map(c => c.name));

  return (
    <PickSplitPane
      list={
        <div className="space-y-1.5">
          {ALL_CLASSES.map(gameClass => (
            <ClassRow
              key={gameClass.name}
              gameClass={gameClass}
              isSelected={selectedNames.has(gameClass.name)}
              onSelect={onClassSelect}
            />
          ))}
        </div>
      }
      detail={
        focused ? (
          <PickDetailPanel>
            <ClassPickDetail
              gameClass={focused}
              selectedSubclass={selectedSubclasses.get(focused.name)}
              onSubclassSelect={onSubclassSelect}
            />
          </PickDetailPanel>
        ) : (
          <PickDetailPlaceholder
            icon={<Swords className="size-6" />}
            title="Pick a class"
            hint="Click a class on the left to see its features and choose a subclass here. You can switch classes anytime — only the subclass resets."
          />
        )
      }
    />
  );
}
