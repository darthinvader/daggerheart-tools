import { preloadClassLookup } from '@/lib/data/classes/lookup';
import { preloadDomainLookup } from '@/lib/data/domains/lookup';

/** Prefetch class + domain lookup chunks (pair with character fetch in route loaders). */
export function preloadGameDataLookups(): Promise<unknown[]> {
  return Promise.all([preloadClassLookup(), preloadDomainLookup()]);
}
