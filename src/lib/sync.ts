import { LedgerState } from '../types';
import { supabase } from './supabase';
import { normalizePlans } from './storage';

const TABLE = 'ledgers';

/** 从云端读取当前用户的整份账本。未登录或表未建时返回 null，绝不抛错中断。 */
export async function pullCloud(userId: string): Promise<LedgerState | null> {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('data, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return {
      plans: normalizePlans(data.data ?? []),
      updatedAt: Number(data.updated_at) || 0,
    };
  } catch (e) {
    console.warn('云端读取失败', e);
    return null;
  }
}

/** 把整份账本写入云端（按 user_id upsert）。失败时抛出，由上层降级为本地模式。 */
export async function pushCloud(userId: string, state: LedgerState): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .upsert(
      { user_id: userId, data: state.plans, updated_at: state.updatedAt },
      { onConflict: 'user_id' }
    );
  if (error) throw error;
}

export type MergeAction = 'upload' | 'download' | 'none';

/**
 * 合并策略：以 updatedAt 较大者为准。
 * 云端不存在 → 用本地（有数据则上传）；云端较新 → 下载；本地较新 → 上传。
 */
export function decideMerge(local: LedgerState, cloud: LedgerState | null): { state: LedgerState; action: MergeAction } {
  if (!cloud) {
    return { state: local, action: local.plans.length ? 'upload' : 'none' };
  }
  if (cloud.updatedAt > local.updatedAt) {
    return { state: cloud, action: 'download' };
  }
  if (local.updatedAt > cloud.updatedAt) {
    return { state: local, action: 'upload' };
  }
  return { state: local, action: 'none' };
}
