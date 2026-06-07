import { Link } from '@tanstack/react-router';
import { AlertTriangle, ChevronRight, Leaf } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { RulesPage } from '@/lib/data/rules/rules-content';
import { cn } from '@/lib/utils';

import { tagToneClasses } from './rules-utils';

interface RulesSectionDetailProps {
  section: RulesPage['sections'][number];
}

export function RulesSectionDetail({ section }: RulesSectionDetailProps) {
  return (
    <div className="space-y-5">
      <p className="text-muted-foreground text-sm leading-relaxed italic">
        {section.summary}
      </p>

      {section.tags && section.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {section.tags.map(tag => (
            <Badge
              key={tag.label}
              variant="outline"
              className={cn(
                'text-xs font-medium shadow-sm',
                tagToneClasses(tag.tone)
              )}
              title={tag.description}
            >
              {tag.label}
            </Badge>
          ))}
        </div>
      )}

      <Separator className="via-border bg-gradient-to-r from-transparent to-transparent" />

      <RulesSectionLists section={section} />
      <RulesSectionAlerts section={section} />
    </div>
  );
}

function RulesSectionLists({
  section,
}: {
  section: RulesPage['sections'][number];
}) {
  return (
    <>
      <section>
        <h3 className="text-sm font-semibold">What it covers</h3>
        <BulletList items={section.bullets} />
      </section>

      {section.details && section.details.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">How it works</h3>
          <BulletList items={section.details} />
        </section>
      )}

      {section.mechanics && section.mechanics.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">Mechanics</h3>
          <BulletList items={section.mechanics} />
        </section>
      )}

      {section.math && section.math.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">Math & Thresholds</h3>
          <BulletList items={section.math} />
        </section>
      )}

      {section.examples && section.examples.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">Examples</h3>
          <BulletList items={section.examples} />
        </section>
      )}
    </>
  );
}

function RulesSectionAlerts({
  section,
}: {
  section: RulesPage['sections'][number];
}) {
  const hasFooter =
    (section.tips?.length ?? 0) > 0 ||
    (section.cautions?.length ?? 0) > 0 ||
    (section.relatedSections?.length ?? 0) > 0;

  if (!hasFooter) return null;

  return (
    <>
      <Separator className="via-border bg-gradient-to-r from-transparent to-transparent" />

      {section.tips && section.tips.length > 0 && (
        <Alert className="border-emerald-500/30 bg-emerald-500/5">
          <Leaf className="size-4 text-emerald-600" />
          <AlertTitle className="text-sm font-semibold text-emerald-700">
            Pro Tip
          </AlertTitle>
          <AlertDescription className="text-emerald-800/80 dark:text-emerald-200/80">
            <BulletList items={section.tips} />
          </AlertDescription>
        </Alert>
      )}

      {section.cautions && section.cautions.length > 0 && (
        <Alert className="border-amber-500/30 bg-amber-500/5">
          <AlertTriangle className="size-4 text-amber-600" />
          <AlertTitle className="text-sm font-semibold text-amber-700">
            Heads Up
          </AlertTitle>
          <AlertDescription className="text-amber-800/80 dark:text-amber-200/80">
            <BulletList items={section.cautions} />
          </AlertDescription>
        </Alert>
      )}

      {section.relatedSections && section.relatedSections.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold">Related Rules</h3>
          <ul className="mt-2 space-y-1.5">
            {section.relatedSections.map(ref => (
              <li key={`${ref.pageId}-${ref.sectionId}`}>
                <Link
                  to={`/rules/${ref.pageId}`}
                  className="text-sm text-sky-600 hover:underline dark:text-sky-400"
                >
                  <span className="flex items-center gap-1.5">
                    <ChevronRight className="size-3.5 shrink-0 opacity-60" />
                    {ref.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="text-muted-foreground mt-2 space-y-1.5 text-sm">
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start gap-2">
          <span className="bg-primary/20 mt-1.5 size-1.5 shrink-0 rounded-full" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
