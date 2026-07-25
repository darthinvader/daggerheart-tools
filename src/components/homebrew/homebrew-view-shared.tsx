/**
 * Shared read-view pieces for homebrew content.
 *
 * Extracted from homebrew-view-dialog.tsx so the campaign dialog and the
 * inline HomebrewViewPanel (/homebrew routes) render the same detail body
 * without copy-paste forks.
 */
import {
  AlertTriangle,
  Eye,
  FileEdit,
  Globe,
  Info,
  Link2,
  Lock,
  MessageSquare,
  Scale,
  Split,
  Star,
} from 'lucide-react';
import { useMemo } from 'react';

import {
  type BalanceIssue,
  lintAdversaryBalance,
  lintClassBalance,
  lintDomainCardBalance,
  lintEnvironmentBalance,
} from '@/lib/homebrew/balance-lint';
import {
  type KeyTermIssue,
  lintKeyTermFields,
} from '@/lib/homebrew/key-terms-lint';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { DomainCard } from '@/lib/schemas/domains';
import type { Environment } from '@/lib/schemas/environments';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';
import { getCardCosts } from '@/lib/utils/card-costs';

import { ContentDetail } from './content-detail-views';

export const HomebrewVisibilityIcon = ({
  visibility,
}: {
  visibility: HomebrewContent['visibility'];
}) => {
  switch (visibility) {
    case 'public':
      return <Globe className="size-3.5 text-emerald-500" />;
    case 'draft':
      return <FileEdit className="size-3.5 text-sky-500" />;
    default:
      return <Lock className="size-3.5 text-amber-500" />;
  }
};

/** Tier lives inside the typed content payload, not the metadata envelope. */
export function getContentTier(content: HomebrewContent): string | null {
  const tier = (content.content as { tier?: unknown } | undefined)?.tier;
  if (typeof tier === 'string' || typeof tier === 'number') {
    return String(tier);
  }
  return null;
}

/** Stats row showing engagement metrics */
export function HomebrewStatsRow({ content }: { content: HomebrewContent }) {
  const stats = [
    {
      icon: Star,
      value: content.starCount ?? 0,
      label: 'stars',
      className: 'text-amber-500',
      show: true,
    },
    {
      icon: MessageSquare,
      value: content.commentCount ?? 0,
      label: 'comments',
      show: true,
    },
    {
      icon: Eye,
      value: content.viewCount ?? 0,
      label: 'views',
      show: (content.viewCount ?? 0) > 0,
    },
    {
      icon: Split,
      value: content.forkCount ?? 0,
      label: 'splits',
      show: (content.forkCount ?? 0) > 0,
    },
  ];

  const campaignCount = content.campaignLinks?.length ?? 0;

  return (
    <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs">
      {stats
        .filter(s => s.show)
        .map(stat => (
          <span key={stat.label} className="flex items-center gap-1">
            <stat.icon className={cn('size-3.5', stat.className)} />
            <span className="tabular-nums">{stat.value}</span> {stat.label}
          </span>
        ))}
      {campaignCount > 0 && (
        <span className="flex items-center gap-1">
          <Link2 className="size-3.5" />
          <span className="tabular-nums">{campaignCount}</span> campaign
          {campaignCount > 1 ? 's' : ''}
        </span>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Balance report — lint the viewed content against SRD baselines + key terms
// ─────────────────────────────────────────────────────────────────────────────

type TermIssue = KeyTermIssue & { field?: string };

interface BalanceReport {
  issues: BalanceIssue[];
  termIssues: TermIssue[];
}

function featureText(
  feature: string | { name?: string; description?: string }
): string {
  return typeof feature === 'string'
    ? feature
    : `${feature.name ?? ''} ${feature.description ?? ''}`;
}

function computeBalanceReport(content: HomebrewContent): BalanceReport | null {
  switch (content.contentType) {
    case 'adversary': {
      const adv = content.content as Adversary;
      const thresholds =
        typeof adv.thresholds === 'object' && adv.thresholds !== null
          ? adv.thresholds
          : null;
      const rawModifier = adv.attack?.modifier;
      const parsedModifier =
        typeof rawModifier === 'number'
          ? rawModifier
          : parseInt(String(rawModifier ?? '').replace(/\+/g, ''), 10);
      const features = (adv.features ?? []).map(f =>
        typeof f === 'string'
          ? { text: f }
          : { name: f.name, type: f.type, text: f.description }
      );
      return {
        issues: lintAdversaryBalance({
          tier: adv.tier,
          role: adv.role,
          difficulty: adv.difficulty ?? null,
          majorThreshold: thresholds?.major ?? null,
          severeThreshold: thresholds?.severe ?? null,
          hitPoints: adv.hp ?? null,
          stress: adv.stress ?? null,
          attackModifier: Number.isNaN(parsedModifier) ? null : parsedModifier,
          damageDice: adv.attack?.damage ?? null,
          features,
        }),
        termIssues: lintKeyTermFields({
          description: adv.description,
          'motives & tactics': adv.motivesAndTactics,
          features: (adv.features ?? []).map(featureText).join('\n'),
        }),
      };
    }
    case 'environment': {
      const env = content.content as Environment;
      const parsedDifficulty =
        typeof env.difficulty === 'number'
          ? env.difficulty
          : parseInt(String(env.difficulty), 10);
      const features = (env.features ?? []).map(f =>
        typeof f === 'string'
          ? { text: f }
          : { name: f.name, text: f.description, questions: f.questions }
      );
      return {
        issues: lintEnvironmentBalance({
          tier: env.tier,
          difficulty: Number.isNaN(parsedDifficulty) ? null : parsedDifficulty,
          impulses: env.impulses,
          features,
        }),
        termIssues: lintKeyTermFields({
          description: env.description,
          impulses: (env.impulses ?? []).join('\n'),
          features: (env.features ?? []).map(featureText).join('\n'),
        }),
      };
    }
    case 'domain_card': {
      const card = content.content as DomainCard;
      return {
        issues: lintDomainCardBalance({
          level: card.level ?? null,
          recallCost: getCardCosts(card).recallCost,
          type: String(card.type ?? '').toLowerCase(),
        }),
        termIssues: lintKeyTermFields({ description: card.description }),
      };
    }
    case 'class': {
      const cls = content.content as {
        description?: string;
        domains?: string[];
        startingEvasion?: number;
        startingHitPoints?: number;
        hopeFeature?: {
          name?: string;
          description?: string;
          hopeCost?: number;
        };
        classFeatures?: { name?: string; description?: string }[];
      };
      return {
        issues: lintClassBalance({
          startingEvasion: cls.startingEvasion ?? null,
          startingHitPoints: cls.startingHitPoints ?? null,
          domains: cls.domains,
          hopeFeature: cls.hopeFeature ?? null,
          classFeatures: cls.classFeatures,
        }),
        termIssues: lintKeyTermFields({
          description: cls.description,
          'hope feature': cls.hopeFeature?.description,
          'class features': (cls.classFeatures ?? [])
            .map(featureText)
            .join('\n'),
        }),
      };
    }
    default:
      return null;
  }
}

function BalanceIssueRow({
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

export function HomebrewBalanceReport({
  content,
}: {
  content: HomebrewContent;
}) {
  const report = useMemo(() => computeBalanceReport(content), [content]);
  if (!report) return null;

  const total = report.issues.length + report.termIssues.length;
  const warningCount =
    report.issues.filter(i => i.severity === 'warning').length +
    report.termIssues.filter(i => i.severity === 'warning').length;

  return (
    <section className="border-border/60 rounded-lg border px-3 py-2">
      <p className="flex items-center gap-1.5 text-xs font-medium">
        <Scale className="size-3.5 text-violet-500" aria-hidden />
        Balance report
        {warningCount > 0 ? (
          <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-1.5 py-0 text-[10px] font-medium text-amber-600 dark:text-amber-400">
            <AlertTriangle className="size-2.5" aria-hidden />
            {warningCount}
          </span>
        ) : null}
      </p>
      {total === 0 ? (
        <p className="text-muted-foreground mt-1 text-xs">
          No issues found — reads like SRD.
        </p>
      ) : (
        <ul className="mt-1.5 space-y-1">
          {report.issues.map((issue, i) => (
            <BalanceIssueRow
              key={`b-${i}`}
              severity={issue.severity}
              label={issue.field}
              message={issue.message}
            />
          ))}
          {report.termIssues.map((issue, i) => (
            <BalanceIssueRow
              key={`t-${i}`}
              severity={issue.severity}
              label={issue.field ?? issue.term}
              message={`“${issue.term}” — ${issue.suggestion}`}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * The dialog's scroll-area content: engagement stats, typed detail view, and
 * the balance report. Kept as one unit so HomebrewViewDialog renders exactly
 * what it did before the extraction.
 */
export function HomebrewViewBody({ content }: { content: HomebrewContent }) {
  return (
    <>
      {/* Stats Row (homebrew-specific) */}
      <div className="mb-3">
        <HomebrewStatsRow content={content} />
      </div>

      {/* Content Detail - same as official view */}
      <ContentDetail
        contentType={content.contentType}
        rawData={content.content}
      />

      {/* Balance report (adversary/environment/domain card/class) */}
      <div className="mt-4 pb-4">
        <HomebrewBalanceReport content={content} />
      </div>
    </>
  );
}
