import { createFileRoute } from '@tanstack/react-router';

import { HubPage } from '@/components/shared/hub-page-layout';

import { HomeExploreSection, HomeHeroSection } from './-home/sections';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  return (
    <HubPage className="flex min-h-[calc(100vh-4rem)] min-w-0 flex-col overflow-x-clip">
      <HomeHeroSection />
      <HomeExploreSection />
    </HubPage>
  );
}
