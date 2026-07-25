import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { HomebrewCard } from '@/components/homebrew/homebrew-card';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  createDefaultAdversaryContent,
  rowToHomebrewContent,
} from '@/lib/schemas/homebrew';
import type { HomebrewContentRow } from '@/lib/schemas/homebrew';

function renderCard(ui: ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

function buildContent(
  overrides: Partial<HomebrewContentRow> = {}
): ReturnType<typeof rowToHomebrewContent> {
  return rowToHomebrewContent({
    id: '22222222-2222-4222-8222-222222222222',
    owner_id: '11111111-1111-4111-8111-111111111111',
    content_type: 'adversary',
    visibility: 'draft',
    name: 'Test Beast',
    description: '',
    content: createDefaultAdversaryContent() as unknown as Record<
      string,
      unknown
    >,
    tags: [],
    forked_from: null,
    campaign_links: [],
    fork_count: 0,
    view_count: 0,
    star_count: 0,
    comment_count: 0,
    deleted_at: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  });
}

describe('HomebrewCard click-to-view', () => {
  it('opens the read view when the card body is clicked', () => {
    const onView = vi.fn();
    renderCard(
      <HomebrewCard content={buildContent()} isOwner onView={onView} />
    );

    fireEvent.click(screen.getByText('Test Beast'));
    expect(onView).toHaveBeenCalledTimes(1);
  });

  it('opens the read view via keyboard (Enter on the card)', () => {
    const onView = vi.fn();
    renderCard(
      <HomebrewCard content={buildContent()} isOwner onView={onView} />
    );

    const card = screen.getByRole('button', { name: 'View Test Beast' });
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(onView).toHaveBeenCalledTimes(1);
  });

  it('quicklist star toggles without opening the view', () => {
    const onView = vi.fn();
    const onToggleStar = vi.fn();
    const { container } = renderCard(
      <HomebrewCard
        content={buildContent()}
        isOwner
        onView={onView}
        onToggleStar={onToggleStar}
      />
    );

    const starButton = container.querySelector('button[aria-pressed]');
    expect(starButton).not.toBeNull();
    fireEvent.click(starButton as Element);

    expect(onToggleStar).toHaveBeenCalledTimes(1);
    expect(onView).not.toHaveBeenCalled();
  });

  it('actions menu trigger does not open the view', () => {
    const onView = vi.fn();
    renderCard(
      <HomebrewCard content={buildContent()} isOwner onView={onView} />
    );

    fireEvent.click(screen.getByLabelText('More actions'));
    expect(onView).not.toHaveBeenCalled();
  });
});
