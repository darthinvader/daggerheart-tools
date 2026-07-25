/**
 * GuidancePanel — inline homebrew-design coaching for the create/edit forms.
 *
 * Renders condensed Homebrew Kit guidance for the content type plus live
 * lint results (balance + key terms) as the author types. Presentational;
 * callers compute issues from `@/lib/homebrew/*` and pass them in.
 */
import {
  AlertTriangle,
  BookOpenCheck,
  ChevronDown,
  Info,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';

import type { BalanceIssue } from '@/lib/homebrew/balance-lint';
import {
  DESIGN_PRINCIPLES,
  getHomebrewGuidance,
} from '@/lib/homebrew/guidance';
import type { KeyTermIssue } from '@/lib/homebrew/key-terms-lint';
import { cn } from '@/lib/utils';

export interface GuidancePanelProps {
  contentType: string;
  /** Balance/structure issues from `balance-lint`. */
  issues?: BalanceIssue[];
  /** Terminology issues from `key-terms-lint`, optionally field-tagged. */
  termIssues?: (KeyTermIssue & { field?: string })[];
  /** Optional tier-baseline slot (stat table / apply button). */
  baselineSlot?: ReactNode;
  className?: string;
}

function IssueRow({
  severity,
  label,
  message,
}: {
  severity: 'warning' | 'info';
  label?: string;
  message: string;
}) {
  const Icon = severity === 'warning' ? AlertTriangle : Info;
  return (
    <li className="flex items-start gap-1.5 text-xs leading-snug">
      <Icon
        className={cn(
          'mt-px size-3.5 shrink-0',
          severity === 'warning' ? 'text-amber-500' : 'text-sky-500'
        )}
        aria-hidden
      />
      <span>
        {label ? (
          <span className="text-muted-foreground font-medium">{label}: </span>
        ) : null}
        {message}
      </span>
    </li>
  );
}

export function GuidancePanel({
  contentType,
  issues = [],
  termIssues = [],
  baselineSlot,
  className,
}: GuidancePanelProps) {
  const guidance = getHomebrewGuidance(contentType);
  const [open, setOpen] = useState(true);
  const [showPrinciples, setShowPrinciples] = useState(false);
  const warningCount =
    issues.filter(i => i.severity === 'warning').length +
    termIssues.filter(i => i.severity === 'warning').length;

  if (!guidance && issues.length === 0 && termIssues.length === 0) {
    return null;
  }

  return (
    <section
      className={cn(
        'rounded-lg border border-violet-500/25 bg-violet-500/5',
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
        aria-expanded={open}
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-violet-500/15 text-violet-600 dark:text-violet-400">
          <Lightbulb className="size-3.5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-sm font-medium">Design guidance</span>
          {guidance ? (
            <span className="text-muted-foreground ml-2 hidden text-xs sm:inline">
              {guidance.summary.split('.')[0]}.
            </span>
          ) : null}
        </span>
        {warningCount > 0 ? (
          <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
            <AlertTriangle className="size-3" aria-hidden />
            {warningCount}
          </span>
        ) : null}
        <ChevronDown
          className={cn(
            'text-muted-foreground size-4 shrink-0 transition-transform',
            open && 'rotate-180'
          )}
          aria-hidden
        />
      </button>

      {open ? (
        <div className="space-y-3 px-3 pb-3">
          {guidance ? (
            <div className="space-y-2">
              {guidance.sections.map(section => (
                <div key={section.title}>
                  <p className="text-xs font-medium">{section.title}</p>
                  <p className="text-muted-foreground text-xs leading-snug">
                    {section.body}
                  </p>
                  {section.tips.length > 0 ? (
                    <ul className="mt-1 space-y-0.5">
                      {section.tips.map(tip => (
                        <li
                          key={tip}
                          className="text-muted-foreground flex items-start gap-1.5 text-[11px] leading-snug"
                        >
                          <Sparkles
                            className="mt-px size-3 shrink-0 text-violet-500/70"
                            aria-hidden
                          />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {baselineSlot}

          {issues.length > 0 || termIssues.length > 0 ? (
            <div className="border-border/60 border-t pt-2">
              <p className="mb-1 text-xs font-medium">Balance &amp; wording</p>
              <ul className="space-y-1">
                {issues.map((issue, i) => (
                  <IssueRow
                    key={`b-${i}`}
                    severity={issue.severity}
                    label={issue.field}
                    message={issue.message}
                  />
                ))}
                {termIssues.map((issue, i) => (
                  <IssueRow
                    key={`t-${i}`}
                    severity={issue.severity}
                    label={issue.field ?? issue.term}
                    message={`“${issue.term}” — ${issue.suggestion}`}
                  />
                ))}
              </ul>
            </div>
          ) : null}

          <div className="border-border/60 border-t pt-2">
            <button
              type="button"
              onClick={() => setShowPrinciples(s => !s)}
              className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-[11px] font-medium"
              aria-expanded={showPrinciples}
            >
              <BookOpenCheck className="size-3.5" aria-hidden />
              The 7 homebrew design principles
              <ChevronDown
                className={cn(
                  'size-3 transition-transform',
                  showPrinciples && 'rotate-180'
                )}
                aria-hidden
              />
            </button>
            {showPrinciples ? (
              <ol className="mt-1.5 list-decimal space-y-1 pl-4">
                {DESIGN_PRINCIPLES.map(principle => (
                  <li
                    key={principle.title}
                    className="text-[11px] leading-snug"
                  >
                    <span className="font-medium">{principle.title}</span>
                    <span className="text-muted-foreground">
                      {' '}
                      — {principle.body}
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
