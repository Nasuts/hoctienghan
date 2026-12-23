import type { VocabItem } from '../../types/learning';

export type VocabPackNumber = 1 | 2 | 3 | 4 | 5;
export type LoadedVocabItem = VocabItem | Omit<VocabItem, 'level'>;

const PACK_LOADERS: Record<VocabPackNumber, () => Promise<LoadedVocabItem[]>> = {
  1: () => import('./pack1').then((m) => m.PACK_1_ITEMS),
  2: () => import('./pack2').then((m) => m.PACK_2_ITEMS),
  3: () => import('./pack3').then((m) => m.PACK_3_ITEMS),
  4: () => import('./pack4').then((m) => m.PACK_4_ITEMS),
  5: () => import('./pack5').then((m) => m.PACK_5_ITEMS),
};

const cache = new Map<VocabPackNumber, LoadedVocabItem[]>();

export async function loadVocabPack(pack: VocabPackNumber): Promise<LoadedVocabItem[]> {
  const hit = cache.get(pack);
  if (hit) return hit;
  const items = await PACK_LOADERS[pack]();
  cache.set(pack, items);
  return items;
}
