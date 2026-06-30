export interface ProgressionState {
  currentLevel: number;
  currentTier: string;
  tierHistory: Record<string, number>;
}
