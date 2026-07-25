/**
 * Homebrew Dashboard Tab Sections
 *
 * Extracted tab content components to reduce HomebrewDashboard complexity.
 */
import {
  BookOpen,
  Compass,
  FileEdit,
  Folder,
  Globe,
  Link2,
  Lock,
  Package,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import { useState } from 'react';

import {
  GmEmptyState,
  GmListRow,
  GmListStack,
  GmSurfaceCard,
} from '@/components/gm/gm-surface';
import { HomebrewChipTabs, HomebrewList } from '@/components/homebrew';
import type { HomebrewChipTabItem } from '@/components/homebrew';
import { HomebrewCard } from '@/components/homebrew/homebrew-card';
import {
  CONTENT_TYPE_CONFIG,
  HOMEBREW_TONE_ICON_CLASSES,
} from '@/components/homebrew/homebrew-list-config';
import { OfficialContentBrowser } from '@/components/homebrew/official-content-browser';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { TabsContent } from '@/components/ui/tabs';
import type {
  HomebrewCollaboratorRole,
  HomebrewContent,
  HomebrewContentType,
  SharedWithMeEntry,
} from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// Tabs List Component
// ─────────────────────────────────────────────────────────────────────────────

interface TabCountsProps {
  all: number;
  public: number;
  private: number;
  draft: number;
  linked: number;
  shared: number;
  starred: number;
  collections: number;
  deleted: number;
}

// sky is used for drafts; shared/recycle-bin map to the nearest canonical
// tones (cyan/red).
function buildHomebrewNavItems(counts: TabCountsProps): HomebrewChipTabItem[] {
  const hideZero = (n: number) => (n > 0 ? n : undefined);
  return [
    { value: 'all', icon: Package, label: 'All', count: counts.all },
    {
      value: 'public',
      icon: Globe,
      label: 'Released',
      count: counts.public,
      tone: 'emerald',
    },
    {
      value: 'private',
      icon: Lock,
      label: 'Private',
      count: counts.private,
      tone: 'amber',
    },
    {
      value: 'draft',
      icon: FileEdit,
      label: 'Drafts',
      count: counts.draft,
      tone: 'sky',
    },
    {
      value: 'quicklist',
      icon: Star,
      label: 'Quicklist',
      count: hideZero(counts.starred),
      tone: 'orange',
    },
    {
      value: 'campaign',
      icon: Link2,
      label: 'Linked',
      count: hideZero(counts.linked),
      tone: 'violet',
    },
    {
      value: 'shared',
      icon: Users,
      label: 'Shared',
      count: hideZero(counts.shared),
      tone: 'cyan',
    },
    {
      value: 'collections',
      icon: Folder,
      label: 'Collections',
      count: hideZero(counts.collections),
      tone: 'blue',
    },
    { value: 'community', icon: Compass, label: 'Community', tone: 'teal' },
    {
      value: 'recycle-bin',
      icon: Trash2,
      label: 'Recycle Bin',
      count: hideZero(counts.deleted),
      tone: 'red',
    },
    { value: 'official', icon: BookOpen, label: 'Official', tone: 'indigo' },
  ];
}

/** Mobile tab switcher — chip row (hidden on desktop, where the sidebar shows). */
export function HomebrewTabsList({
  counts,
  value,
  onValueChange,
}: {
  counts: TabCountsProps;
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <HomebrewChipTabs
      className="lg:hidden"
      items={buildHomebrewNavItems(counts)}
      value={value}
      onValueChange={onValueChange}
    />
  );
}

/**
 * Desktop primary navigation — left sidebar (GM workspace idiom), one entry
 * per dashboard tab with tone icon square and count.
 */
export function HomebrewSidebarNav({
  counts,
  value,
  onValueChange,
}: {
  counts: TabCountsProps;
  value: string;
  onValueChange: (value: string) => void;
}) {
  const items = buildHomebrewNavItems(counts);
  const library = items.filter(i => i.value !== 'recycle-bin');
  const recycleBin = items.find(i => i.value === 'recycle-bin');

  const renderItem = (item: HomebrewChipTabItem) => {
    const active = item.value === value;
    const Icon = item.icon;
    return (
      <button
        key={item.value}
        type="button"
        aria-pressed={active}
        onClick={() => onValueChange(item.value)}
        className={cn(
          'flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
          active
            ? 'bg-muted text-foreground ring-primary/20 ring-1'
            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
        )}
      >
        <span
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-md',
            item.tone
              ? HOMEBREW_TONE_ICON_CLASSES[item.tone]
              : 'bg-muted text-muted-foreground'
          )}
        >
          {Icon ? <Icon className="size-3.5" aria-hidden /> : null}
        </span>
        <span className="truncate">{item.label}</span>
        {item.count != null && (
          <span className="bg-background/60 ml-auto rounded px-1 text-[10px] leading-4 font-medium tabular-nums">
            {item.count}
          </span>
        )}
      </button>
    );
  };

  return (
    <nav
      aria-label="Homebrew sections"
      className="border-border/60 bg-muted/15 sticky top-16 hidden w-52 shrink-0 flex-col gap-0.5 self-start rounded-lg border p-2 lg:flex xl:w-56"
    >
      {library.map(renderItem)}
      {recycleBin && (
        <>
          <div className="border-border/60 mx-1 my-1.5 border-t" />
          {renderItem(recycleBin)}
        </>
      )}
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Content Tab Props (shared by multiple tabs)
// ─────────────────────────────────────────────────────────────────────────────

interface ContentTabProps {
  items: HomebrewContent[];
  isLoading: boolean;
  currentUserId: string;
  onView: (item: HomebrewContent) => void;
  onEdit: (item: HomebrewContent) => void;
  onDelete: (item: HomebrewContent) => void;
  onFork: (item: HomebrewContent) => void;
  onCreate: (type: HomebrewContentType) => void;
  emptyMessage: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// All Tab
// ─────────────────────────────────────────────────────────────────────────────

export function AllContentTab(props: ContentTabProps) {
  return (
    <TabsContent value="all">
      <HomebrewList
        items={props.items}
        isLoading={props.isLoading}
        currentUserId={props.currentUserId}
        onView={props.onView}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        onFork={props.onFork}
        onCreate={props.onCreate}
        emptyMessage={props.emptyMessage}
      />
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Public Tab
// ─────────────────────────────────────────────────────────────────────────────

export function PublicContentTab(props: ContentTabProps) {
  return (
    <TabsContent value="public">
      <HomebrewList
        items={props.items}
        isLoading={props.isLoading}
        currentUserId={props.currentUserId}
        onView={props.onView}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        onFork={props.onFork}
        onCreate={props.onCreate}
        emptyMessage={props.emptyMessage}
      />
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Private Tab
// ─────────────────────────────────────────────────────────────────────────────

export function PrivateContentTab(props: ContentTabProps) {
  return (
    <TabsContent value="private">
      <HomebrewList
        items={props.items}
        isLoading={props.isLoading}
        currentUserId={props.currentUserId}
        onView={props.onView}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        onFork={props.onFork}
        onCreate={props.onCreate}
        emptyMessage={props.emptyMessage}
      />
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Drafts Tab (work in progress — own state, not lumped with private)
// ─────────────────────────────────────────────────────────────────────────────

export function DraftsContentTab(props: ContentTabProps) {
  return (
    <TabsContent value="draft">
      <HomebrewList
        items={props.items}
        isLoading={props.isLoading}
        currentUserId={props.currentUserId}
        onView={props.onView}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        onFork={props.onFork}
        onCreate={props.onCreate}
        emptyMessage={props.emptyMessage}
      />
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Quicklist Tab
// ─────────────────────────────────────────────────────────────────────────────

export function QuicklistTab(props: ContentTabProps) {
  return (
    <TabsContent value="quicklist">
      <HomebrewList
        items={props.items}
        isLoading={props.isLoading}
        currentUserId={props.currentUserId}
        onView={props.onView}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        onFork={props.onFork}
        onCreate={props.onCreate}
        emptyMessage={props.emptyMessage}
      />
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Campaign Linked Tab
// ─────────────────────────────────────────────────────────────────────────────

export function CampaignLinkedTab(props: ContentTabProps) {
  return (
    <TabsContent value="campaign">
      <HomebrewList
        items={props.items}
        isLoading={props.isLoading}
        currentUserId={props.currentUserId}
        onView={props.onView}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
        onFork={props.onFork}
        onCreate={props.onCreate}
        emptyMessage={props.emptyMessage}
      />
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared With Me Tab (collaborator access via migration 025)
// ─────────────────────────────────────────────────────────────────────────────

function SharedRoleBadge({ role }: { role: HomebrewCollaboratorRole }) {
  return (
    <span
      className={cn(
        'shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium',
        role === 'editor'
          ? 'bg-violet-500/10 text-violet-600 dark:text-violet-400'
          : 'bg-muted/60 text-muted-foreground'
      )}
    >
      {role === 'editor' ? 'Editor' : 'Viewer'}
    </span>
  );
}

interface SharedTabProps {
  entries: SharedWithMeEntry[];
  isLoading: boolean;
  currentUserId: string;
  onView: (item: HomebrewContent) => void;
  onEdit: (item: HomebrewContent) => void;
  onFork: (item: HomebrewContent) => void;
}

export function SharedTab({
  entries,
  isLoading,
  currentUserId,
  onView,
  onEdit,
  onFork,
}: SharedTabProps) {
  if (isLoading) {
    return (
      <TabsContent value="shared">
        <div className="text-muted-foreground flex h-40 items-center justify-center text-sm">
          Loading shared content...
        </div>
      </TabsContent>
    );
  }

  if (entries.length === 0) {
    return (
      <TabsContent value="shared">
        <GmEmptyState
          icon={Users}
          title="Nothing shared with you yet"
          description="When someone invites you to view or co-author their homebrew, it will appear here."
        />
      </TabsContent>
    );
  }

  return (
    <TabsContent value="shared">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {entries.map(entry => {
          const isEditor = entry.role === 'editor';
          return (
            <HomebrewCard
              key={entry.content.id}
              content={entry.content}
              isOwner={entry.content.ownerId === currentUserId}
              canEdit={isEditor}
              headerAccessory={<SharedRoleBadge role={entry.role} />}
              onView={() => onView(entry.content)}
              onEdit={isEditor ? () => onEdit(entry.content) : undefined}
              onFork={() => onFork(entry.content)}
              canInteract={false}
            />
          );
        })}
      </div>
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Official Content Tab
// ─────────────────────────────────────────────────────────────────────────────

export function OfficialContentTab() {
  return (
    <TabsContent value="official">
      <OfficialContentBrowser />
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Collections Tab
// ─────────────────────────────────────────────────────────────────────────────

interface CollectionsTabProps {
  isLoading: boolean;
  collections: Array<{
    id: string;
    name: string;
    description?: string | null;
  }>;
  selectedCollectionId: string | null;
  selectedCollection: {
    name: string;
    description?: string | null;
  } | null;
  onSelectCollection: (id: string) => void;
  onDeleteCollection: (id: string) => void;
  isDeletingCollection: boolean;
  onCreateClick: () => void;
  isContentLoading: boolean;
  orderedContent: HomebrewContent[];
  currentUserId: string;
  contentTabProps: Omit<
    ContentTabProps,
    'items' | 'isLoading' | 'emptyMessage'
  >;
}

export function CollectionsTab({
  isLoading,
  collections,
  selectedCollectionId,
  selectedCollection,
  onSelectCollection,
  onDeleteCollection,
  isDeletingCollection,
  onCreateClick,
  isContentLoading,
  orderedContent,
  currentUserId,
  contentTabProps,
}: CollectionsTabProps) {
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  return (
    <TabsContent value="collections">
      {isLoading ? (
        <div className="text-muted-foreground flex h-40 items-center justify-center text-sm">
          Loading collections...
        </div>
      ) : collections.length === 0 ? (
        <GmEmptyState
          icon={Folder}
          title="No collections yet"
          description="Collections let you organize your homebrew content into curated sets."
          action={
            <Button
              size="sm"
              className="h-7 gap-1.5 text-xs"
              onClick={onCreateClick}
            >
              <Plus className="size-3.5" /> Create Collection
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-[300px_1fr]">
          <GmSurfaceCard
            title="Your Collections"
            description="Pick a collection to view its items."
            icon={Folder}
            tone="blue"
            action={
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                title="Create collection"
                onClick={onCreateClick}
              >
                <Plus className="size-3.5" />
              </Button>
            }
            bodyClassName="px-1.5"
          >
            <GmListStack>
              {collections.map(collection => (
                <GmListRow
                  key={collection.id}
                  icon={Folder}
                  stripeTone="blue"
                  title={collection.name}
                  subtitle={collection.description}
                  onClick={() => onSelectCollection(collection.id)}
                  className={cn(
                    collection.id === selectedCollectionId && 'bg-muted/50'
                  )}
                  trailing={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive size-7 opacity-0 transition-opacity group-hover:opacity-100"
                      title="Delete collection"
                      onClick={e => {
                        e.stopPropagation();
                        setDeleteTargetId(collection.id);
                      }}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  }
                />
              ))}
            </GmListStack>
          </GmSurfaceCard>

          <GmSurfaceCard
            title={selectedCollection?.name ?? 'Collection'}
            description={selectedCollection?.description ?? undefined}
            icon={Package}
            tone="violet"
          >
            {isContentLoading ? (
              <div className="text-muted-foreground flex h-40 items-center justify-center text-sm">
                Loading collection items...
              </div>
            ) : orderedContent.length === 0 ? (
              <GmEmptyState
                icon={Package}
                title="No items yet"
                description="This collection doesn't have any items yet."
              />
            ) : (
              <HomebrewList
                items={orderedContent}
                isLoading={false}
                currentUserId={currentUserId}
                onView={contentTabProps.onView}
                onEdit={contentTabProps.onEdit}
                onDelete={contentTabProps.onDelete}
                onFork={contentTabProps.onFork}
                onCreate={contentTabProps.onCreate}
                showCreateButton={false}
                emptyMessage="No items in this collection."
              />
            )}
          </GmSurfaceCard>
        </div>
      )}

      <AlertDialog
        open={!!deleteTargetId}
        onOpenChange={open => {
          if (!open) setDeleteTargetId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Collection</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this collection? The homebrew
              items inside it will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeletingCollection}
              onClick={async () => {
                if (deleteTargetId) {
                  await onDeleteCollection(deleteTargetId);
                  setDeleteTargetId(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TabsContent>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Recycle Bin Tab
// ─────────────────────────────────────────────────────────────────────────────

type RecycleBinItem = HomebrewContent & {
  deletedAt?: string | null;
};

interface RecycleBinTabProps {
  items: RecycleBinItem[];
  isLoading: boolean;
  onRestore: (item: HomebrewContent) => void;
  onPermanentDelete: (item: HomebrewContent) => void;
  onEmptyBin: () => void;
  isRestorePending: boolean;
  isPermanentDeletePending: boolean;
  isEmptyBinPending: boolean;
}

export function RecycleBinTab({
  items,
  isLoading,
  onRestore,
  onPermanentDelete,
  onEmptyBin,
  isRestorePending,
  isPermanentDeletePending,
  isEmptyBinPending,
}: RecycleBinTabProps) {
  if (isLoading) {
    return (
      <TabsContent value="recycle-bin">
        <div className="text-muted-foreground flex h-40 items-center justify-center text-sm">
          Loading deleted items...
        </div>
      </TabsContent>
    );
  }

  if (items.length === 0) {
    return (
      <TabsContent value="recycle-bin">
        <GmEmptyState
          icon={Trash2}
          title="Recycle bin is empty"
          description="Deleted homebrew items will appear here and can be restored."
        />
      </TabsContent>
    );
  }

  return (
    <TabsContent value="recycle-bin">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-muted-foreground text-xs">
          {items.length} item(s) in recycle bin
        </p>
        <Button
          variant="outline"
          size="sm"
          className="text-destructive hover:text-destructive h-7 gap-1.5 text-xs"
          onClick={onEmptyBin}
          disabled={isEmptyBinPending}
        >
          <Trash2 className="size-3.5" />
          Empty Recycle Bin
        </Button>
      </div>
      <GmListStack>
        {items.map(item => {
          const config = CONTENT_TYPE_CONFIG[item.contentType];
          const TypeIcon = config.icon;
          return (
            <GmListRow
              key={item.id}
              icon={TypeIcon}
              iconClassName={cn(config.bgColor, config.color)}
              stripeTone="rose"
              title={item.name}
              subtitle={`Deleted ${
                item.deletedAt
                  ? new Date(item.deletedAt).toLocaleDateString()
                  : 'recently'
              }`}
              className="opacity-70 transition-opacity hover:opacity-100"
              trailing={
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    title="Restore"
                    onClick={() => onRestore(item)}
                    disabled={isRestorePending}
                  >
                    <RotateCcw className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive size-7"
                    title="Delete forever"
                    onClick={() => onPermanentDelete(item)}
                    disabled={isPermanentDeletePending}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </>
              }
            />
          );
        })}
      </GmListStack>
    </TabsContent>
  );
}
