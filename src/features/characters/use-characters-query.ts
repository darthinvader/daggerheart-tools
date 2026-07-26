import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  type CharacterRecord,
  type CharacterSummary,
  createCharacter,
  createDefaultCharacter,
  deleteCharacter,
  emptyRecyclingBin,
  fetchAllCharacters,
  permanentlyDeleteCharacter,
  restoreCharacter,
  toCharacterSummary,
} from '@/lib/api/characters';
import { characterQueryKeys } from '@/lib/api/query-client';
import { generateId } from '@/lib/utils';

// Hook: Fetch all characters as summaries
export function useCharactersQuery() {
  return useQuery({
    queryKey: characterQueryKeys.list(),
    queryFn: async (): Promise<CharacterSummary[]> => {
      const characters = await fetchAllCharacters();
      return characters.map(toCharacterSummary);
    },
  });
}

// Hook: Create new character mutation
export function useCreateCharacterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name?: string): Promise<CharacterRecord> => {
      const id = generateId();
      const character = createDefaultCharacter(id);
      if (name) {
        character.identity.name = name;
      }
      return createCharacter(character);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.all });
    },
  });
}

// Hook: Delete character mutation
export function useDeleteCharacterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCharacter,
    onMutate: async id => {
      await queryClient.cancelQueries({ queryKey: characterQueryKeys.list() });
      const previous = queryClient.getQueryData<CharacterSummary[]>(
        characterQueryKeys.list()
      );

      queryClient.setQueryData<CharacterSummary[]>(
        characterQueryKeys.list(),
        current =>
          (current ?? []).map(character =>
            character.id === id
              ? { ...character, deletedAt: new Date().toISOString() }
              : character
          )
      );

      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(characterQueryKeys.list(), context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.all });
    },
  });
}

export function useRestoreCharacterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreCharacter,
    onMutate: async id => {
      await queryClient.cancelQueries({ queryKey: characterQueryKeys.list() });
      const previous = queryClient.getQueryData<CharacterSummary[]>(
        characterQueryKeys.list()
      );

      queryClient.setQueryData<CharacterSummary[]>(
        characterQueryKeys.list(),
        current =>
          (current ?? []).map(character =>
            character.id === id ? { ...character, deletedAt: null } : character
          )
      );

      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(characterQueryKeys.list(), context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.all });
    },
  });
}

export function usePermanentlyDeleteCharacterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: permanentlyDeleteCharacter,
    onMutate: async id => {
      await queryClient.cancelQueries({ queryKey: characterQueryKeys.list() });
      const previous = queryClient.getQueryData<CharacterSummary[]>(
        characterQueryKeys.list()
      );

      queryClient.setQueryData<CharacterSummary[]>(
        characterQueryKeys.list(),
        current => (current ?? []).filter(character => character.id !== id)
      );

      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(characterQueryKeys.list(), context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.all });
    },
  });
}

export function useEmptyRecyclingBinMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: emptyRecyclingBin,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: characterQueryKeys.list() });
      const previous = queryClient.getQueryData<CharacterSummary[]>(
        characterQueryKeys.list()
      );

      queryClient.setQueryData<CharacterSummary[]>(
        characterQueryKeys.list(),
        current => (current ?? []).filter(character => !character.deletedAt)
      );

      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(characterQueryKeys.list(), context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.all });
    },
  });
}
