import { en } from './en';
import { zh } from './zh';
import { ja } from './ja';
import type { Dict } from './dict';
import type { Lang } from './types';

export const dicts: Record<Lang, Dict> = { en, zh, ja };

export * from './types';
export type { Dict } from './dict';

export function getDict(lang: Lang): Dict {
  return dicts[lang] ?? en;
}
