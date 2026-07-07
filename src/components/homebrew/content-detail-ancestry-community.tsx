/**
 * Content Detail Views — ancestry + community.
 */
import { Home, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

export function AncestryDetail({ raw }: { raw: unknown }) {
  const anc = raw as {
    name: string;
    description: string;
    heightRange?: string;
    lifespan?: string;
    physicalCharacteristics?: string[];
    primaryFeature?: { name: string; description: string; type?: string };
    secondaryFeature?: { name: string; description: string; type?: string };
  };

  return (
    <div className="space-y-4">
      {/* Overview */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
          Overview
        </div>
        <p className="text-muted-foreground text-sm">{anc.description}</p>
        {(anc.heightRange || anc.lifespan) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {anc.heightRange && (
              <Badge variant="outline">{anc.heightRange}</Badge>
            )}
            {anc.lifespan && <Badge variant="outline">{anc.lifespan}</Badge>}
          </div>
        )}
      </div>

      {/* Physical Characteristics */}
      {anc.physicalCharacteristics &&
        anc.physicalCharacteristics.length > 0 && (
          <div className="bg-card rounded-lg border p-4">
            <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
              <Users className="size-3" />
              Physical Characteristics
            </div>
            <div className="flex flex-wrap gap-2">
              {anc.physicalCharacteristics.map((char, i) => (
                <Badge key={i} variant="outline" className="bg-muted/50">
                  {char}
                </Badge>
              ))}
            </div>
          </div>
        )}

      {/* Primary Feature */}
      {anc.primaryFeature && (
        <div className="rounded-lg border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-500/10 p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
            Primary Feature
          </div>
          <h4 className="mb-2 font-semibold">{anc.primaryFeature.name}</h4>
          <p className="text-muted-foreground text-sm">
            {anc.primaryFeature.description}
          </p>
        </div>
      )}

      {/* Secondary Feature */}
      {anc.secondaryFeature && (
        <div className="rounded-lg border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-cyan-700 uppercase dark:text-cyan-300">
            Secondary Feature
          </div>
          <h4 className="mb-2 font-semibold">{anc.secondaryFeature.name}</h4>
          <p className="text-muted-foreground text-sm">
            {anc.secondaryFeature.description}
          </p>
        </div>
      )}
    </div>
  );
}

export function CommunityDetail({ raw }: { raw: unknown }) {
  const comm = raw as {
    name: string;
    description: string;
    commonTraits?: string[];
    feature?: { name: string; description: string };
  };

  return (
    <div className="space-y-4">
      {/* Overview */}
      <div className="bg-card rounded-lg border p-4">
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-300">
          Overview
        </div>
        <p className="text-muted-foreground text-sm">{comm.description}</p>
      </div>

      {/* Common Traits */}
      {comm.commonTraits && comm.commonTraits.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
            <Home className="size-3" />
            Common Traits
          </div>
          <div className="flex flex-wrap gap-2">
            {comm.commonTraits.map((trait, i) => (
              <Badge
                key={i}
                variant="outline"
                className="border-teal-500/30 bg-teal-500/10 text-teal-700 capitalize dark:text-teal-300"
              >
                {trait}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Community Feature */}
      {comm.feature && (
        <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-teal-500/30 bg-teal-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-teal-700 uppercase dark:text-teal-300">
            Community Feature
          </div>
          <h4 className="mb-2 font-semibold">{comm.feature.name}</h4>
          <p className="text-muted-foreground text-sm">
            {comm.feature.description}
          </p>
        </div>
      )}
    </div>
  );
}
