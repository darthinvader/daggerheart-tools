import * as React from 'react';

import { ReferencePage, type ReferencePageConfig } from './reference-page';

export type ReferenceRouteSearch = {
  q?: string;
  sort?: string;
  dir?: 'asc' | 'desc';
  f?: string;
  id?: string;
};

/** Shared shell — wires URL search params into ReferencePage. */
export function ReferenceRoutePage<T>({
  config,
  searchParams,
}: {
  config: ReferencePageConfig<T>;
  searchParams: ReferenceRouteSearch;
}) {
  return (
    <ReferencePage
      config={config}
      initialSearchQuery={searchParams.q}
      initialSortBy={searchParams.sort}
      initialSortDir={searchParams.dir}
      initialFilters={searchParams.f}
      initialSelectedId={searchParams.id}
    />
  );
}

/** Memoize loader-backed page configs. */
export function useLoaderReferenceConfig<T>(
  items: T[],
  createConfig: (items: T[]) => ReferencePageConfig<T>
): ReferencePageConfig<T> {
  return React.useMemo(() => createConfig(items), [items, createConfig]);
}
