import {
  createRootRoute,
  type ErrorComponentProps,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';
import { lazy, Suspense } from 'react';

import { LocalModeBanner } from '@/components/shared/local-mode-banner';
import { SyncPendingBanner } from '@/components/shared/sync-pending-banner';
import { AriaLiveAnnouncer } from '@/components/ui/aria-live-announcer';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const Navbar = lazy(() =>
  import('@/components/navbar/navbar').then(m => ({ default: m.Navbar }))
);

function NavbarSkeleton() {
  return (
    <header className="bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
      <div className="flex h-14 w-full items-center px-4 lg:px-6">
        <div className="bg-muted h-5 w-32 animate-pulse rounded" />
      </div>
    </header>
  );
}

/**
 * Skip-to-content link for keyboard accessibility.
 * Hidden by default, becomes visible when focused.
 */
function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="bg-primary text-primary-foreground focus:ring-ring fixed top-4 left-4 z-[100] -translate-y-16 rounded-md px-4 py-2 font-medium transition-transform focus:translate-y-0 focus:ring-2 focus:ring-offset-2 focus:outline-none"
    >
      Skip to main content
    </a>
  );
}

function RootComponent() {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const isRulesTopicPage =
    pathname.startsWith('/rules/') && pathname !== '/rules/';
  const isReferencesBrowserPage =
    pathname.startsWith('/references/') && pathname !== '/references/';
  const isCharacterSheetPage =
    /^\/character\/(view\/)?[^/]+$/.test(pathname) &&
    pathname !== '/character/new';
  // Creation manages its own scroll regions + footer, same as the sheet.
  const isCharacterCreationPage = /^\/character\/[^/]+\/create$/.test(pathname);
  const isCampaignStudioPage = /^\/gm\/campaigns\/[^/]+(\/battle)?$/.test(
    pathname
  );
  const isGmWorkspacePage = pathname.startsWith('/gm') && !isCampaignStudioPage;
  const isHomebrewPage = pathname.startsWith('/homebrew');
  const isFullHeightRoute =
    isReferencesBrowserPage ||
    isRulesTopicPage ||
    isCharacterSheetPage ||
    isCharacterCreationPage ||
    isCampaignStudioPage ||
    isGmWorkspacePage ||
    isHomebrewPage;
  const hideFooter =
    isRulesTopicPage ||
    isReferencesBrowserPage ||
    isCharacterSheetPage ||
    isCharacterCreationPage ||
    isCampaignStudioPage ||
    isGmWorkspacePage ||
    isHomebrewPage;

  return (
    <AriaLiveAnnouncer>
      <TooltipProvider delayDuration={200}>
        <div
          className={cn(
            'flex flex-col',
            isFullHeightRoute ? 'fixed inset-0 overflow-hidden' : 'min-h-svh'
          )}
        >
          <SkipToContent />
          <Suspense fallback={<NavbarSkeleton />}>
            <Navbar />
          </Suspense>
          <LocalModeBanner />
          <SyncPendingBanner />
          <main
            id="main-content"
            className={cn(
              'flex min-h-0 flex-1 flex-col',
              isFullHeightRoute && 'overflow-hidden'
            )}
            tabIndex={-1}
          >
            <Outlet />
          </main>
          <Toaster position="bottom-right" richColors closeButton />
          {!hideFooter && (
            <footer className="bg-muted/40 border-border/60 border-t px-4 py-3 text-center text-xs">
              <div className="container mx-auto max-w-2xl">
                <p className="text-muted-foreground leading-relaxed">
                  Fan-made tool for friends. Not affiliated with Darrington
                  Press or Daggerheart. For official info, visit{' '}
                  <a
                    href="https://www.daggerheart.com"
                    className="text-foreground hover:text-primary font-medium underline underline-offset-4 transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    daggerheart.com
                  </a>
                </p>
                <div className="text-muted-foreground/70 mt-3 flex items-center justify-center gap-3">
                  <span>Built by</span>
                  <a
                    href="https://github.com/darthinvader"
                    className="text-foreground hover:text-primary font-medium underline underline-offset-4 transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    darthinvader
                  </a>
                  <span>·</span>
                  <a
                    href="mailto:psaradakisj@gmail.com"
                    className="text-foreground hover:text-primary font-medium underline underline-offset-4 transition-colors"
                  >
                    Contact
                  </a>
                </div>
              </div>
            </footer>
          )}
        </div>
      </TooltipProvider>
    </AriaLiveAnnouncer>
  );
}

export const Route = createRootRoute({
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
  component: RootComponent,
});
