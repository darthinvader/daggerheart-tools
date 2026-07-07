import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import type {
  CampaignGuidance,
  CampaignMechanic,
} from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

function MechanicRulesList({
  rules,
  className,
}: {
  rules: string[];
  className?: string;
}) {
  const filtered = rules.filter(r => r.trim());
  if (filtered.length === 0) return null;

  return (
    <ol
      className={cn(
        'text-muted-foreground mt-2 list-none space-y-1.5 text-sm leading-relaxed',
        className
      )}
    >
      {filtered.map((rule, index) => (
        <li key={index} className="flex gap-2">
          <span className="text-primary/70 shrink-0 text-xs font-medium tabular-nums">
            {index + 1}.
          </span>
          <span>{rule}</span>
        </li>
      ))}
    </ol>
  );
}

export function CompactMechanicBlock({
  mechanic,
}: {
  mechanic: CampaignMechanic;
}) {
  const [open, setOpen] = useState(false);
  const ruleCount = mechanic.rules.filter(r => r.trim()).length;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="rounded-lg border">
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="hover:bg-muted/40 flex w-full items-start gap-2 px-3 py-2.5 text-left transition-colors"
          >
            <ChevronDown
              className={cn(
                'text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform',
                open && 'rotate-180'
              )}
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{mechanic.name}</p>
              {mechanic.description ? (
                <p
                  className={cn(
                    'text-muted-foreground mt-0.5 text-xs leading-relaxed',
                    !open && 'line-clamp-2'
                  )}
                >
                  {mechanic.description}
                </p>
              ) : null}
              {!open && ruleCount > 0 ? (
                <p className="text-muted-foreground mt-1 text-[10px]">
                  {ruleCount} rule{ruleCount === 1 ? '' : 's'}
                </p>
              ) : null}
            </div>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="border-t px-3 py-2.5">
            <MechanicRulesList rules={mechanic.rules} />
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

function CompactGuidanceBlock({ item }: { item: CampaignGuidance }) {
  const [open, setOpen] = useState(false);
  const hasQuestions = item.questions.some(q => q.trim());

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="rounded-lg border">
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="hover:bg-muted/40 flex w-full items-start gap-2 px-3 py-2.5 text-left transition-colors"
          >
            <ChevronDown
              className={cn(
                'text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform',
                open && 'rotate-180'
              )}
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{item.name}</p>
              {item.description ? (
                <p
                  className={cn(
                    'text-muted-foreground mt-0.5 text-xs leading-relaxed',
                    !open && 'line-clamp-2'
                  )}
                >
                  {item.description}
                </p>
              ) : null}
            </div>
          </button>
        </CollapsibleTrigger>
        {hasQuestions ? (
          <CollapsibleContent>
            <div className="border-t px-3 py-2.5">
              <p className="text-muted-foreground mb-1.5 text-[10px] font-semibold tracking-wide uppercase">
                Character questions
              </p>
              <ul className="text-muted-foreground space-y-1 text-xs leading-relaxed">
                {item.questions
                  .filter(q => q.trim())
                  .map((question, index) => (
                    <li key={index} className="flex gap-2">
                      <span className="text-primary/70 shrink-0">•</span>
                      <span>{question}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </CollapsibleContent>
        ) : null}
      </div>
    </Collapsible>
  );
}

function GuidanceGroup({
  title,
  items,
}: {
  title: string;
  items: CampaignGuidance[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
        {title}
      </p>
      <div className="space-y-2">
        {items.map(item => (
          <CompactGuidanceBlock key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}

export function FrameGuidanceSection({
  communityGuidance,
  ancestryGuidance,
  classGuidance,
}: {
  communityGuidance: CampaignGuidance[];
  ancestryGuidance: CampaignGuidance[];
  classGuidance: CampaignGuidance[];
}) {
  const total =
    communityGuidance.length + ancestryGuidance.length + classGuidance.length;
  if (total === 0) return null;

  return (
    <div className="space-y-4">
      <GuidanceGroup title="Community" items={communityGuidance} />
      <GuidanceGroup title="Ancestry" items={ancestryGuidance} />
      <GuidanceGroup title="Class" items={classGuidance} />
    </div>
  );
}
