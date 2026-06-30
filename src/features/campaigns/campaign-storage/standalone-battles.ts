import { getAuthenticatedUser } from '@/lib/auth';
import { BattleStateSchema } from '@/lib/schemas/battle';
import type { BattleState } from '@/lib/schemas/battle';
import { supabase } from '@/lib/supabase';
import { generateId } from '@/lib/utils';

import type { StandaloneBattleRow, StandaloneBattleSummary } from './types';

export async function listStandaloneBattles(): Promise<
  StandaloneBattleSummary[]
> {
  const { data, error } = await supabase
    .from('standalone_battles')
    .select('id,name,created_at,updated_at')
    .is('deleted_at', null)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error listing standalone battles:', error.message ?? error);
    throw error;
  }

  return (data ?? []).map(row => ({
    id: row.id as string,
    name: row.name as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }));
}

export async function getStandaloneBattle(
  battleId: string
): Promise<BattleState | undefined> {
  const { data, error } = await supabase
    .from('standalone_battles')
    .select('id,name,state,created_at,updated_at')
    .eq('id', battleId)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error fetching standalone battle:', error.message ?? error);
    throw error;
  }

  const rawState = (data as StandaloneBattleRow).state ?? {};
  const parsed = BattleStateSchema.safeParse(rawState);
  if (!parsed.success) {
    console.error(
      'Failed to parse standalone battle state:',
      parsed.error.message
    );
    return undefined;
  }

  return {
    ...parsed.data,
    id: data.id as string,
    name: data.name as string,
    createdAt: data.created_at as string,
    updatedAt: data.updated_at as string,
  };
}

export async function createStandaloneBattle(
  battle: Omit<BattleState, 'id' | 'createdAt' | 'updatedAt'>
): Promise<BattleState> {
  const now = new Date().toISOString();
  const user = await getAuthenticatedUser();

  const newBattle: BattleState = {
    ...battle,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };

  const { data, error } = await supabase
    .from('standalone_battles')
    .insert({
      owner_id: user.id,
      name: newBattle.name,
      state: newBattle,
    })
    .select('id,name,state,created_at,updated_at')
    .single();

  if (error) {
    console.error('Error creating standalone battle:', error.message ?? error);
    throw error;
  }

  return {
    ...newBattle,
    id: data.id as string,
    name: data.name as string,
    createdAt: data.created_at as string,
    updatedAt: data.updated_at as string,
  };
}

export async function updateStandaloneBattle(
  battleId: string,
  updates: BattleState
): Promise<BattleState | undefined> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('standalone_battles')
    .update({
      name: updates.name,
      state: { ...updates, updatedAt: now },
    })
    .eq('id', battleId)
    .is('deleted_at', null)
    .select('id,name,state,created_at,updated_at')
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error updating standalone battle:', error.message ?? error);
    throw error;
  }

  const rawState = (data as StandaloneBattleRow).state ?? {};
  const parsed = BattleStateSchema.safeParse(rawState);
  if (!parsed.success) {
    console.error(
      'Failed to parse standalone battle state:',
      parsed.error.message
    );
    return undefined;
  }

  return {
    ...parsed.data,
    id: data.id as string,
    name: data.name as string,
    createdAt: data.created_at as string,
    updatedAt: data.updated_at as string,
  };
}

export async function deleteStandaloneBattle(
  battleId: string
): Promise<boolean> {
  const { error } = await supabase
    .from('standalone_battles')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', battleId)
    .is('deleted_at', null);

  if (error) {
    console.error('Error deleting standalone battle:', error.message ?? error);
    throw error;
  }

  return true;
}
