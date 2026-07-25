import type {
  InfiniteData,
  UseInfiniteQueryResult,
} from '@tanstack/react-query';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import type {
  HomebrewCollaboratorRole,
  HomebrewContent,
  HomebrewContentType,
  HomebrewVisibility,
} from '@/lib/schemas/homebrew';

import {
  addHomebrewCollaborator,
  addHomebrewComment,
  addHomebrewStar,
  addHomebrewToCollection,
  createHomebrewCollection,
  createHomebrewContent,
  type CreateHomebrewContentInput,
  deleteHomebrewCollection,
  deleteHomebrewComment,
  deleteHomebrewContent,
  emptyRecycleBin,
  getHomebrewContent,
  getHomebrewContentBatch,
  getHomebrewForCharacter,
  getMyHomebrewStats,
  getOrCreateQuicklist,
  linkHomebrewToCampaign,
  linkHomebrewToCharacter,
  listCampaignHomebrewContent,
  listCollectionItems,
  listDeletedHomebrewContent,
  listHomebrewCollaborators,
  listHomebrewComments,
  type ListHomebrewOptions,
  listMyHomebrewCollections,
  listMyHomebrewContent,
  listMyHomebrewStars,
  listPublicHomebrewContent,
  listSharedWithMe,
  listStarredHomebrewContent,
  permanentlyDeleteHomebrewContent,
  removeHomebrewCollaborator,
  removeHomebrewFromCollection,
  removeHomebrewStar,
  restoreHomebrewContent,
  unlinkHomebrewFromCampaign,
  unlinkHomebrewFromCharacter,
  updateHomebrewContent,
  updateHomebrewVisibility,
} from './homebrew-storage';
import { listHomebrewRevisions } from './homebrew-storage-history';

const STALE_5_MIN = 1000 * 60 * 5;
const STALE_2_MIN = 1000 * 60 * 2;
const STALE_1_MIN = 1000 * 60;
const STALE_30_SEC = 1000 * 30;

export const homebrewKeys = {
  all: ['homebrew'] as const,
  lists: () => [...homebrewKeys.all, 'list'] as const,
  list: (options: ListHomebrewOptions) =>
    [...homebrewKeys.lists(), options] as const,
  myContent: (options?: ListHomebrewOptions) =>
    [...homebrewKeys.lists(), 'my', options ?? {}] as const,
  deletedContent: () => [...homebrewKeys.lists(), 'deleted'] as const,
  publicContent: (options?: ListHomebrewOptions) =>
    [...homebrewKeys.lists(), 'public', options ?? {}] as const,
  campaignContent: (campaignId: string, options?: ListHomebrewOptions) =>
    [...homebrewKeys.lists(), 'campaign', campaignId, options ?? {}] as const,
  forCharacter: (contentType: HomebrewContentType, campaignId?: string) =>
    [...homebrewKeys.lists(), 'forCharacter', contentType, campaignId] as const,
  details: () => [...homebrewKeys.all, 'detail'] as const,
  detail: (id: string) => [...homebrewKeys.details(), id] as const,
  batch: (ids: string[]) => [...homebrewKeys.all, 'batch', ids] as const,
  stats: () => [...homebrewKeys.all, 'stats'] as const,
  stars: () => [...homebrewKeys.all, 'stars'] as const,
  myStars: (ids?: string[]) => [...homebrewKeys.stars(), ids ?? []] as const,
  collections: () => [...homebrewKeys.all, 'collections'] as const,
  collectionItems: (collectionId: string) =>
    [...homebrewKeys.collections(), 'items', collectionId] as const,
  comments: () => [...homebrewKeys.all, 'comments'] as const,
  homebrewComments: (homebrewId: string) =>
    [...homebrewKeys.comments(), homebrewId] as const,
  revisions: () => [...homebrewKeys.all, 'revisions'] as const,
  homebrewRevisions: (homebrewId: string) =>
    [...homebrewKeys.revisions(), homebrewId] as const,
};

type HomebrewListResult = Awaited<ReturnType<typeof listMyHomebrewContent>>;

export function useHomebrewContent(id: string | undefined) {
  return useQuery({
    queryKey: homebrewKeys.detail(id ?? ''),
    queryFn: () => (id ? getHomebrewContent(id) : undefined),
    enabled: !!id,
    staleTime: STALE_5_MIN,
  });
}

export function useHomebrewContentBatch(ids: string[], enabled = true) {
  return useQuery({
    queryKey: homebrewKeys.batch(ids),
    queryFn: () => getHomebrewContentBatch(ids),
    enabled: enabled && ids.length > 0,
    staleTime: STALE_1_MIN,
  });
}

export function useMyHomebrewContent(options: ListHomebrewOptions = {}) {
  return useQuery({
    queryKey: homebrewKeys.myContent(options),
    queryFn: () => listMyHomebrewContent(options),
    staleTime: STALE_2_MIN,
  });
}

export function useStarredHomebrewContent() {
  return useQuery({
    queryKey: [...homebrewKeys.lists(), 'starred'] as const,
    queryFn: listStarredHomebrewContent,
    staleTime: STALE_1_MIN,
  });
}

export function usePublicHomebrewContent(options: ListHomebrewOptions = {}) {
  return useQuery({
    queryKey: homebrewKeys.publicContent(options),
    queryFn: () => listPublicHomebrewContent(options),
    staleTime: STALE_5_MIN,
  });
}

export function useCampaignHomebrewContent(
  campaignId: string | undefined,
  options: ListHomebrewOptions = {}
) {
  return useQuery({
    queryKey: homebrewKeys.campaignContent(campaignId ?? '', options),
    queryFn: () =>
      campaignId
        ? listCampaignHomebrewContent(campaignId, options)
        : Promise.resolve({ items: [], total: 0, hasMore: false }),
    enabled: !!campaignId,
    staleTime: STALE_2_MIN,
  });
}

export function useHomebrewForCharacter(
  contentType: HomebrewContentType,
  campaignId?: string
) {
  return useQuery({
    queryKey: homebrewKeys.forCharacter(contentType, campaignId),
    queryFn: () => getHomebrewForCharacter(contentType, campaignId),
    staleTime: STALE_5_MIN,
  });
}

function useMyHomebrewStats() {
  return useQuery({
    queryKey: homebrewKeys.stats(),
    queryFn: getMyHomebrewStats,
    staleTime: STALE_5_MIN,
  });
}

const DEFAULT_PAGE_SIZE = 20;

export function useMyHomebrewContentInfinite(
  options: Omit<ListHomebrewOptions, 'limit' | 'offset'> = {}
): UseInfiniteQueryResult<InfiniteData<HomebrewListResult, number>, Error> {
  return useInfiniteQuery<
    HomebrewListResult,
    Error,
    InfiniteData<HomebrewListResult, number>,
    readonly unknown[],
    number
  >({
    queryKey: [...homebrewKeys.myContent(options), 'infinite'] as const,
    queryFn: ({ pageParam = 0 }: { pageParam?: number }) => {
      const offset = pageParam;
      return listMyHomebrewContent({
        ...options,
        limit: DEFAULT_PAGE_SIZE,
        offset,
      });
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      return allPages.reduce((acc, page) => acc + page.items.length, 0);
    },
    staleTime: STALE_2_MIN,
  });
}

export function usePublicHomebrewContentInfinite(
  options: Omit<ListHomebrewOptions, 'limit' | 'offset'> = {}
): UseInfiniteQueryResult<InfiniteData<HomebrewListResult, number>, Error> {
  return useInfiniteQuery<
    HomebrewListResult,
    Error,
    InfiniteData<HomebrewListResult, number>,
    readonly unknown[],
    number
  >({
    queryKey: [...homebrewKeys.publicContent(options), 'infinite'] as const,
    queryFn: ({ pageParam = 0 }: { pageParam?: number }) => {
      const offset = pageParam;
      return listPublicHomebrewContent({
        ...options,
        limit: DEFAULT_PAGE_SIZE,
        offset,
      });
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      return allPages.reduce((acc, page) => acc + page.items.length, 0);
    },
    staleTime: STALE_5_MIN,
  });
}

function useCampaignHomebrewContentInfinite(
  campaignId: string | undefined,
  options: Omit<ListHomebrewOptions, 'limit' | 'offset'> = {}
): UseInfiniteQueryResult<InfiniteData<HomebrewListResult, number>, Error> {
  return useInfiniteQuery<
    HomebrewListResult,
    Error,
    InfiniteData<HomebrewListResult, number>,
    readonly unknown[],
    number
  >({
    queryKey: [
      ...homebrewKeys.campaignContent(campaignId ?? '', options),
      'infinite',
    ] as const,
    queryFn: ({ pageParam = 0 }: { pageParam?: number }) => {
      const offset = pageParam;
      return campaignId
        ? listCampaignHomebrewContent(campaignId, {
            ...options,
            limit: DEFAULT_PAGE_SIZE,
            offset,
          })
        : Promise.resolve({ items: [], total: 0, hasMore: false });
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasMore) return undefined;
      return allPages.reduce((acc, page) => acc + page.items.length, 0);
    },
    enabled: !!campaignId,
    staleTime: STALE_2_MIN,
  });
}

export function useCreateHomebrewContent() {
  const queryClient = useQueryClient();

  return useMutation<HomebrewContent, Error, CreateHomebrewContentInput>({
    mutationFn: createHomebrewContent,
    onSuccess: newContent => {
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.stats() });
      queryClient.setQueryData(homebrewKeys.detail(newContent.id), newContent);
    },
  });
}

export function useUpdateHomebrewContent() {
  const queryClient = useQueryClient();

  return useMutation<
    HomebrewContent | undefined,
    Error,
    {
      id: string;
      updates: {
        content?: unknown;
        name?: string;
        description?: string;
        visibility?: HomebrewVisibility;
        tags?: string[];
        campaignLinks?: string[];
      };
    }
  >({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: {
        content?: unknown;
        name?: string;
        description?: string;
        visibility?: HomebrewVisibility;
        tags?: string[];
        campaignLinks?: string[];
      };
    }) =>
      updateHomebrewContent(
        id,
        updates as Parameters<typeof updateHomebrewContent>[1]
      ),
    onSuccess: (updatedContent, { id }) => {
      if (updatedContent) {
        queryClient.setQueryData(homebrewKeys.detail(id), updatedContent);
      }
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.homebrewRevisions(id),
      });
    },
  });
}

export function useDeleteHomebrewContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteHomebrewContent,
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: homebrewKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.stats() });
    },
  });
}

export function useDeletedHomebrewContent() {
  return useQuery({
    queryKey: homebrewKeys.deletedContent(),
    queryFn: () => listDeletedHomebrewContent(),
    staleTime: STALE_2_MIN,
  });
}

export function useRestoreHomebrewContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreHomebrewContent,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.stats() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.detail(id) });
    },
  });
}

export function usePermanentlyDeleteHomebrewContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: permanentlyDeleteHomebrewContent,
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: homebrewKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.stats() });
    },
  });
}

export function useEmptyRecycleBin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: emptyRecycleBin,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.stats() });
    },
  });
}

export function useMyHomebrewStars(homebrewIds: string[] = []) {
  return useQuery({
    queryKey: homebrewKeys.myStars(homebrewIds),
    queryFn: () => listMyHomebrewStars(homebrewIds),
    enabled: homebrewIds.length > 0,
    staleTime: STALE_30_SEC,
  });
}

export function useToggleHomebrewStar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      homebrewId,
      isStarred,
    }: {
      homebrewId: string;
      isStarred: boolean;
    }) => {
      if (isStarred) {
        await removeHomebrewStar(homebrewId);
      } else {
        await addHomebrewStar(homebrewId);
      }
      return { homebrewId, isStarred: !isStarred };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: homebrewKeys.stars() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.stats() });
    },
  });
}

export function useHomebrewCollections(enabled = true) {
  return useQuery({
    queryKey: homebrewKeys.collections(),
    queryFn: listMyHomebrewCollections,
    staleTime: STALE_1_MIN,
    enabled,
  });
}

export function useCreateHomebrewCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      name,
      description,
    }: {
      name: string;
      description?: string;
    }) => createHomebrewCollection(name, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: homebrewKeys.collections() });
    },
  });
}

export function useDeleteHomebrewCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (collectionId: string) =>
      deleteHomebrewCollection(collectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: homebrewKeys.collections() });
    },
  });
}

export function useQuicklist() {
  return useQuery({
    queryKey: [...homebrewKeys.collections(), 'quicklist'] as const,
    queryFn: getOrCreateQuicklist,
    staleTime: STALE_1_MIN,
  });
}

export function useAddHomebrewToCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      collectionId,
      homebrewId,
    }: {
      collectionId: string;
      homebrewId: string;
    }) => addHomebrewToCollection(collectionId, homebrewId),
    onSuccess: (_, { collectionId }) => {
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.collectionItems(collectionId),
      });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
    },
  });
}

function useRemoveHomebrewFromCollection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      collectionId,
      homebrewId,
    }: {
      collectionId: string;
      homebrewId: string;
    }) => removeHomebrewFromCollection(collectionId, homebrewId),
    onSuccess: (_, { collectionId }) => {
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.collectionItems(collectionId),
      });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
    },
  });
}

export function useCollectionItems(collectionId: string | undefined) {
  return useQuery({
    queryKey: homebrewKeys.collectionItems(collectionId ?? ''),
    queryFn: () => (collectionId ? listCollectionItems(collectionId) : []),
    enabled: !!collectionId,
    staleTime: STALE_1_MIN,
  });
}

export function useHomebrewComments(homebrewId: string | undefined) {
  return useQuery({
    queryKey: homebrewKeys.homebrewComments(homebrewId ?? ''),
    queryFn: () => (homebrewId ? listHomebrewComments(homebrewId) : []),
    enabled: !!homebrewId,
    staleTime: STALE_30_SEC,
  });
}

export function useAddHomebrewComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ homebrewId, body }: { homebrewId: string; body: string }) =>
      addHomebrewComment(homebrewId, body),
    onSuccess: (_, { homebrewId }) => {
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.homebrewComments(homebrewId),
      });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
    },
  });
}

export function useDeleteHomebrewComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: { commentId: string; homebrewId: string }) =>
      deleteHomebrewComment(variables.commentId),
    onSuccess: (_, { homebrewId }) => {
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.homebrewComments(homebrewId),
      });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
    },
  });
}

export function useUpdateHomebrewVisibility() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      visibility,
    }: {
      id: string;
      visibility: HomebrewVisibility;
    }) => updateHomebrewVisibility(id, visibility),
    onSuccess: (updatedContent, { id }) => {
      if (updatedContent) {
        queryClient.setQueryData(homebrewKeys.detail(id), updatedContent);
      }
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.stats() });
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.homebrewRevisions(id),
      });
    },
  });
}

export function useLinkHomebrewToCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      homebrewId,
      campaignId,
    }: {
      homebrewId: string;
      campaignId: string;
    }) => linkHomebrewToCampaign(homebrewId, campaignId),
    onSuccess: (_, { homebrewId, campaignId }) => {
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.detail(homebrewId),
      });
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.campaignContent(campaignId),
      });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.myContent() });
    },
  });
}

export function useUnlinkHomebrewFromCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      homebrewId,
      campaignId,
    }: {
      homebrewId: string;
      campaignId: string;
    }) => unlinkHomebrewFromCampaign(homebrewId, campaignId),
    onSuccess: (_, { homebrewId, campaignId }) => {
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.detail(homebrewId),
      });
      queryClient.invalidateQueries({
        queryKey: homebrewKeys.campaignContent(campaignId),
      });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.myContent() });
    },
  });
}

export function useLinkHomebrewToCharacter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      homebrewId,
      characterId,
    }: {
      homebrewId: string;
      characterId: string;
    }) => linkHomebrewToCharacter(homebrewId, characterId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
    },
  });
}

function useUnlinkHomebrewFromCharacter() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      homebrewId,
      characterId,
    }: {
      homebrewId: string;
      characterId: string;
    }) => unlinkHomebrewFromCharacter(homebrewId, characterId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
    },
  });
}

function usePrefetchHomebrewContent() {
  const queryClient = useQueryClient();

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: homebrewKeys.detail(id),
      queryFn: () => getHomebrewContent(id),
      staleTime: STALE_5_MIN,
    });
  };
}

// =====================================================================================
// Revision history (migration 026)
// =====================================================================================

export function useHomebrewRevisions(homebrewId: string | undefined) {
  return useQuery({
    queryKey: homebrewKeys.homebrewRevisions(homebrewId ?? ''),
    queryFn: () => (homebrewId ? listHomebrewRevisions(homebrewId) : []),
    enabled: !!homebrewId,
    staleTime: STALE_1_MIN,
  });
}

// =====================================================================================
// Sharing & co-authoring (migration 025)
// =====================================================================================

export function useHomebrewCollaborators(homebrewId: string | undefined) {
  return useQuery({
    queryKey: [...homebrewKeys.all, 'collaborators', homebrewId ?? ''] as const,
    queryFn: () =>
      homebrewId ? listHomebrewCollaborators(homebrewId) : undefined,
    enabled: !!homebrewId,
    staleTime: STALE_1_MIN,
  });
}

export function useSharedWithMe(enabled = true) {
  return useQuery({
    queryKey: [...homebrewKeys.lists(), 'sharedWithMe'] as const,
    queryFn: listSharedWithMe,
    enabled,
    staleTime: STALE_1_MIN,
  });
}

export function useAddHomebrewCollaborator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      homebrewId,
      email,
      role,
    }: {
      homebrewId: string;
      email: string;
      role: HomebrewCollaboratorRole;
    }) => addHomebrewCollaborator(homebrewId, email, role),
    onSuccess: (_, { homebrewId }) => {
      queryClient.invalidateQueries({
        queryKey: [...homebrewKeys.all, 'collaborators', homebrewId],
      });
    },
  });
}

export function useRemoveHomebrewCollaborator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      homebrewId,
      userId,
    }: {
      homebrewId: string;
      userId: string;
    }) => removeHomebrewCollaborator(homebrewId, userId),
    onSuccess: (_, { homebrewId }) => {
      queryClient.invalidateQueries({
        queryKey: [...homebrewKeys.all, 'collaborators', homebrewId],
      });
      queryClient.invalidateQueries({ queryKey: homebrewKeys.lists() });
    },
  });
}
