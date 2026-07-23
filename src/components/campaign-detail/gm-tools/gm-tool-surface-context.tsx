import { createContext, use } from 'react';

export type GmToolSurface = 'card' | 'panel' | 'grid';

export const GmToolSurfaceContext = createContext<GmToolSurface>('card');

export function useGmToolSurface(): GmToolSurface {
  return use(GmToolSurfaceContext);
}
