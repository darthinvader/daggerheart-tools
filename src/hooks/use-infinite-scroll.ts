/**
 * Generic infinite scroll hook using IntersectionObserver.
 * Extracted from duplicated patterns in homebrew browse and dashboard.
 */
import { useEffect, useRef } from 'react';

interface UseInfiniteScrollOptions {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  /** Distance from viewport edge to trigger load (0-1, default 0.1) */
  threshold?: number;
  /** Root margin for IntersectionObserver (default '200px') */
  rootMargin?: string;
}

/**
 * Observes a sentinel element and calls fetchNextPage when it becomes
 * visible, provided there are more pages and nothing is already loading.
 */
export function useInfiniteScroll({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  threshold = 0.1,
  rootMargin = '200px',
}: UseInfiniteScrollOptions) {
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, threshold, rootMargin]);

  return loadMoreRef;
}
