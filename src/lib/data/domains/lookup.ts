import type { DomainCard } from '@/lib/schemas/domains';

type DomainDataModule = typeof import('./index');

let domainData: DomainDataModule | null = null;

const domainDataPromise: Promise<DomainDataModule> = import('./index').then(
  mod => {
    domainData = mod;
    return mod;
  }
);

/** Start loading full domain card data (call from route loaders alongside other prefetches). */
export function preloadDomainLookup(): Promise<DomainDataModule> {
  return domainDataPromise;
}

function requireDomainData(): DomainDataModule {
  if (!domainData) {
    throw new Error(
      'Domain card data is still loading. Ensure preloadDomainLookup() runs in the route loader before sync lookups.'
    );
  }
  return domainData;
}

export function getCardByName(name: string): DomainCard | undefined {
  return requireDomainData().getCardByName(name);
}

export function getCardsByDomain(domain: string): DomainCard[] {
  return requireDomainData().getCardsByDomain(domain);
}

export function getCardsForDomains(domains: string[]): DomainCard[] {
  return requireDomainData().getCardsForDomains(domains);
}

export function getAllDomainCards(): DomainCard[] {
  return requireDomainData().getAllDomainCards();
}
