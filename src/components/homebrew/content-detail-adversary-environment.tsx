/**
 * Content Detail Views — adversary + environment.
 */
import {
  AlertTriangle,
  Brain,
  Heart,
  Skull,
  Sparkles,
  Swords,
  Target,
  TreePine,
} from 'lucide-react';

import type { Adversary } from '@/lib/schemas/adversaries';
import type { Environment } from '@/lib/schemas/environments';

import { formatFeature, formatThresholds } from './content-detail-shared';

export function AdversaryDetail({ adv }: { adv: Adversary }) {
  return (
    <div className="space-y-4">
      {/* Overview */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
          <Skull className="size-3" />
          Overview
        </div>
        <p className="text-muted-foreground text-sm">{adv.description}</p>
      </div>

      {/* Motives & Tactics */}
      {adv.motivesAndTactics && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-300">
            <Brain className="size-3" />
            Motives & Tactics
          </div>
          <p className="text-muted-foreground text-sm">
            {adv.motivesAndTactics}
          </p>
        </div>
      )}

      {/* Core Stats */}
      <div className="bg-muted/40 text-muted-foreground grid grid-cols-2 gap-3 rounded-lg border p-4 text-sm">
        <div className="col-span-2 mb-1">
          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
            <Target className="size-3" />
            Core Stats
          </div>
        </div>
        <div>
          <span className="font-semibold">Difficulty</span> {adv.difficulty}
        </div>
        <div>
          <span className="font-semibold">Thresholds</span>{' '}
          {formatThresholds(adv.thresholds)}
        </div>
        <div>
          <Heart className="mr-1 inline size-3" />
          <span className="font-semibold">HP</span> {adv.hp}
        </div>
        <div>
          <AlertTriangle className="mr-1 inline size-3" />
          <span className="font-semibold">Stress</span> {adv.stress}
        </div>
      </div>

      {/* Attack */}
      {adv.attack && (
        <div className="rounded-lg border border-red-500/30 bg-gradient-to-r from-red-500/10 to-rose-500/10 p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-red-700 uppercase dark:text-red-300">
            <Swords className="size-3" />
            Attack
          </div>
          <p className="text-sm">
            <span className="font-semibold">{adv.attack.modifier}</span>{' '}
            {adv.attack.name} · {adv.attack.range} · {adv.attack.damage}
          </p>
        </div>
      )}

      {/* Experiences */}
      {adv.experiences && adv.experiences.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300">
            <Brain className="size-3" />
            Experiences
          </div>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {adv.experiences.map((exp, i) => (
              <li key={i}>
                {typeof exp === 'string' ? exp : `${exp.name} +${exp.bonus}`}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Features */}
      {adv.features && adv.features.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
            <Sparkles className="size-3" />
            Features
          </div>
          <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
            {adv.features.map((feat, i) => (
              <li key={i}>{formatFeature(feat)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function EnvironmentDetail({ env }: { env: Environment }) {
  return (
    <div className="space-y-4">
      {/* Overview */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
          <TreePine className="size-3" />
          Overview
        </div>
        <p className="text-muted-foreground text-sm">{env.description}</p>
      </div>

      {/* Scene Stats */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-sky-700 uppercase dark:text-sky-300">
          <Target className="size-3" />
          Scene Stats
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold">Difficulty</span> {env.difficulty}
          </div>
          <div>
            <span className="font-semibold">Type</span> {env.type}
          </div>
        </div>
      </div>

      {/* Impulses */}
      {env.impulses?.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
            <Brain className="size-3" />
            Impulses
          </div>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {env.impulses.map((imp, i) => (
              <li key={i}>{imp}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Potential Adversaries */}
      {env.potentialAdversaries?.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
            <Swords className="size-3" />
            Potential Adversaries
          </div>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {env.potentialAdversaries.map((adv, i) => (
              <li key={i}>{adv}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Features */}
      {env.features?.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
            <Sparkles className="size-3" />
            Features
          </div>
          <ul className="text-muted-foreground list-disc space-y-2 pl-5 text-sm">
            {env.features.map((feat, i) => (
              <li key={i}>{formatFeature(feat)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
