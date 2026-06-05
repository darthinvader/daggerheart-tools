import { ClientSpa } from './client-wrapper';

/**
 * Catch-all route that renders the existing SPA.
 * The SPA is loaded client-side only (ssr:false) because
 * TanStack Router stores and Radix UI hooks are not SSR-compatible.
 */
export default function CatchAllPage() {
  return <ClientSpa />;
}
