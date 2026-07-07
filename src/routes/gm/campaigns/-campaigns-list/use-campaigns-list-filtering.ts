import { useMemo, useState } from 'react';

import type { Campaign } from '@/lib/schemas/campaign';

export function useCampaignsListFiltering(campaigns: Campaign[]) {
  const [searchQuery, setSearchQuery] = useState('');
  const [complexityFilter, setComplexityFilter] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const filteredCampaigns = useMemo(() => {
    let result = campaigns;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        c =>
          c.name.toLowerCase().includes(query) ||
          c.frame.pitch.toLowerCase().includes(query) ||
          c.frame.themes.some(t => t.toLowerCase().includes(query))
      );
    }

    if (complexityFilter) {
      result = result.filter(c => c.frame.complexity === complexityFilter);
    }

    result = [...result].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortOrder === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [campaigns, searchQuery, complexityFilter, sortOrder]);

  const toggleSortOrder = () =>
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));

  const clearFilters = () => {
    setSearchQuery('');
    setComplexityFilter(null);
  };

  const isFiltered = !!searchQuery.trim() || !!complexityFilter;

  return {
    searchQuery,
    setSearchQuery,
    complexityFilter,
    setComplexityFilter,
    sortOrder,
    toggleSortOrder,
    filteredCampaigns,
    isFiltered,
    clearFilters,
  };
}
