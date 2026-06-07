import * as React from 'react';

import type {
  RulesProgressTrack,
  RulesRecentRead,
} from '@/lib/rules-progress/types';

export interface RulesProgressContextValue {
  isSyncing: boolean;
  markRead: (pageId: string, sectionId: string) => void;
  isRead: (
    track: RulesProgressTrack,
    pageId: string,
    sectionId: string
  ) => boolean;
  isReadOnPage: (pageId: string, sectionId: string) => boolean;
  isRecentlyRead: (
    track: RulesProgressTrack,
    pageId: string,
    sectionId: string
  ) => boolean;
  isRecentlyReadOnPage: (pageId: string, sectionId: string) => boolean;
  getPageProgress: (
    track: RulesProgressTrack,
    pageId: string,
    totalSections?: number
  ) => { read: number; total: number };
  getTotalProgress: (track: RulesProgressTrack) => {
    read: number;
    total: number;
  };
  getRecentReads: (
    track: RulesProgressTrack,
    limit?: number
  ) => RulesRecentRead[];
  getHistory: (track?: RulesProgressTrack, limit?: number) => RulesRecentRead[];
  getSuggestedNextSectionId: (
    pageId: string,
    track: RulesProgressTrack
  ) => string | null;
  resetProgress: (track?: RulesProgressTrack) => void;
}

export const RulesProgressContext =
  React.createContext<RulesProgressContextValue | null>(null);

export function useRulesProgress(): RulesProgressContextValue {
  const context = React.useContext(RulesProgressContext);
  if (!context) {
    throw new Error(
      'useRulesProgress must be used within RulesProgressProvider'
    );
  }
  return context;
}
