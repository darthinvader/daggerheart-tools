import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  useStudioDensity,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';
import { cn } from '@/lib/utils';

export type BuildStudioMeta = {
  title: string;
  blurb: string;
  Icon: LucideIcon;
};

export function BuildStudioHeader({
  namespace,
  meta,
  minimal,
  flow,
  trailing,
}: {
  namespace: string;
  meta: BuildStudioMeta;
  minimal?: boolean;
  flow?: boolean;
  trailing?: ReactNode;
}) {
  const Icon = meta.Icon;

  return (
    <header
      className={cn(
        `${namespace}-studio-header`,
        'build-studio-header',
        minimal && `${namespace}-studio-header-min`,
        flow && `${namespace}-studio-header-flow`
      )}
    >
      <div
        className={cn(
          `${namespace}-studio-header-top`,
          'build-studio-header-top'
        )}
      >
        <Icon
          className={cn(
            `${namespace}-studio-header-icon`,
            'build-studio-header-icon'
          )}
          aria-hidden
        />
        <div
          className={cn(
            `${namespace}-studio-header-copy`,
            'build-studio-header-copy'
          )}
        >
          <h3
            className={cn(
              `${namespace}-studio-header-title`,
              'build-studio-header-title'
            )}
          >
            {meta.title}
          </h3>
          {!minimal ? (
            <p
              className={cn(
                `${namespace}-studio-header-blurb`,
                'build-studio-header-blurb'
              )}
            >
              {meta.blurb}
            </p>
          ) : null}
        </div>
        {trailing ? (
          <div
            className={cn(
              `${namespace}-studio-header-trailing`,
              'build-studio-header-trailing'
            )}
          >
            {trailing}
          </div>
        ) : null}
      </div>
    </header>
  );
}

export function BuildStudioBody({
  namespace,
  surface,
  meta,
  trailing,
  children,
  headerMinimal,
}: {
  namespace: string;
  surface?: RestStudioSurface;
  meta: BuildStudioMeta;
  trailing?: ReactNode;
  children: ReactNode;
  /** Force minimal header (hide blurb) regardless of layout tier */
  headerMinimal?: boolean;
}) {
  const layoutTier = useStudioPanelLayout(surface);
  const { compact, sliver } = useStudioDensity(layoutTier);

  return (
    <div className={cn(`${namespace}-studio-body`, 'build-studio-body')}>
      <BuildStudioHeader
        namespace={namespace}
        meta={meta}
        minimal={headerMinimal ?? (compact || sliver)}
        flow={surface === 'flow'}
        trailing={trailing}
      />
      <div
        className={cn(`${namespace}-studio-content`, 'build-studio-content')}
      >
        {children}
      </div>
    </div>
  );
}
