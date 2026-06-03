import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, Search } from 'lucide-react';
import * as React from 'react';

import { RulesSectionIcons } from '@/components/rules/rules-section-icons';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { RULES_INDEX_CARDS, RULES_PAGES } from '@/lib/data/rules/rules-content';
import { Scroll } from '@/lib/icons';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/rules/')({
  component: RulesIndexPage,
});

function RulesIndexPage() {
  const [search, setSearch] = React.useState('');

  const filteredCards = React.useMemo(() => {
    if (!search.trim()) return RULES_INDEX_CARDS;
    const query = search.toLowerCase();
    return RULES_INDEX_CARDS.filter(card => {
      const pageKey = card.to.replace('/rules/', '');
      const page = RULES_PAGES[pageKey];
      const sectionText = page
        ? page.sections
            .map(s => `${s.title} ${s.summary} ${s.bullets.join(' ')}`)
            .join(' ')
        : '';
      return (
        card.title.toLowerCase().includes(query) ||
        card.description.toLowerCase().includes(query) ||
        sectionText.toLowerCase().includes(query)
      );
    });
  }, [search]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-10 text-center">
        <h1 className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-4xl font-bold text-transparent">
          <Scroll className="mr-2 inline-block size-8" />
          Daggerheart Rules Guide
        </h1>
        <p className="text-muted-foreground mx-auto mt-3 max-w-2xl text-lg">
          Quick, friendly rule breakdowns for players and GMs. Pick a section to
          dive in.
        </p>
        <div className="relative mx-auto mt-6 max-w-md">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder="Search rules... (e.g. death, armor, hope)"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredCards.map(card => (
          <Link key={card.to} to={card.to} className="group">
            <Card className="group-hover:border-primary/40 relative h-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
              <div className={`h-2 bg-gradient-to-r ${card.gradient}`} />
              <div
                className={cn(
                  'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
                  'from-primary/5 bg-gradient-to-br via-transparent to-transparent'
                )}
              />
              <CardHeader className="relative">
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'ring-border/50 shrink-0 rounded-xl p-3 shadow-sm ring-1 transition-all duration-300 group-hover:scale-110',
                      card.tint
                    )}
                  >
                    {(() => {
                      const IconComp = RulesSectionIcons[card.iconKey];
                      return IconComp ? (
                        <IconComp className={cn('size-6', card.accent)} />
                      ) : null;
                    })()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="group-hover:text-primary text-xl transition-colors">
                      {card.title}
                    </CardTitle>
                    <CardDescription className="mt-1 line-clamp-2 text-sm leading-relaxed">
                      {card.description}
                    </CardDescription>
                    <div className="mt-3 flex items-center gap-2">
                      {(() => {
                        const pageKey = card.to.replace('/rules/', '');
                        const page = RULES_PAGES[pageKey];
                        if (!page) return null;
                        return (
                          <Badge
                            variant="secondary"
                            className="text-xs font-medium"
                          >
                            {page.sections.length} section
                            {page.sections.length !== 1 ? 's' : ''}
                          </Badge>
                        );
                      })()}
                      <span className="text-primary/60 flex items-center gap-1 text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100">
                        Read
                        <ArrowRight className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      {filteredCards.length === 0 && (
        <p className="text-muted-foreground mt-8 text-center text-sm">
          No rules matched &quot;{search}&quot;. Try a different keyword.
        </p>
      )}
    </div>
  );
}
