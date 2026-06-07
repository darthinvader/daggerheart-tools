import { Search } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSearchShortcutLabel } from '@/hooks/use-shortcut-label';

const GlobalSearchPalette = React.lazy(() =>
  import('./global-search-palette').then(module => ({
    default: module.GlobalSearchPalette,
  }))
);

export function GlobalSearch() {
  const searchShortcut = useSearchShortcutLabel();
  const [engaged, setEngaged] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const navbarInputRef = React.useRef<HTMLInputElement>(null);

  const engage = React.useCallback(() => {
    setEngaged(true);
  }, []);

  const openPalette = React.useCallback(() => {
    engage();
    setOpen(true);
  }, [engage]);

  const handleQueryChange = React.useCallback(
    (value: string) => {
      engage();
      setQuery(value);
      if (value.length > 0) setOpen(true);
    },
    [engage]
  );

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (mod && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) {
          setOpen(false);
          setQuery('');
        } else {
          openPalette();
          window.requestAnimationFrame(() => navbarInputRef.current?.focus());
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, openPalette]);

  const handleNavbarKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
    if (event.key === 'ArrowDown' || event.key === 'Enter') {
      event.preventDefault();
      openPalette();
    }
  };

  return (
    <>
      <div className="relative hidden w-40 shrink-0 min-[900px]:flex lg:w-48 xl:w-56">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          ref={navbarInputRef}
          value={query}
          onChange={event => handleQueryChange(event.target.value)}
          onFocus={openPalette}
          onKeyDown={handleNavbarKeyDown}
          placeholder="Search site..."
          className="h-9 pr-19 pl-9 text-sm"
          aria-label={`Search site (${searchShortcut})`}
          aria-keyshortcuts="Control+K"
          aria-expanded={open}
          aria-controls="global-search-results"
          role="combobox"
        />
        <kbd className="text-muted-foreground bg-muted pointer-events-none absolute top-1/2 right-2 hidden max-w-18 -translate-y-1/2 truncate rounded border px-1.5 py-0.5 text-[10px] xl:inline">
          {searchShortcut}
        </kbd>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={openPalette}
        className="min-[900px]:hidden"
        aria-label="Search site"
      >
        <Search className="size-5" />
      </Button>

      {engaged && (
        <React.Suspense fallback={null}>
          <GlobalSearchPalette
            open={open}
            onOpenChange={setOpen}
            query={query}
            onQueryChange={setQuery}
          />
        </React.Suspense>
      )}
    </>
  );
}
