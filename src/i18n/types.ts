export const LANGS = ['en', 'zh', 'ja'] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_LABEL: Record<Lang, string> = {
  en: 'English',
  zh: '简体中文',
  ja: '日本語',
};

export const HTML_LANG: Record<Lang, string> = {
  en: 'en',
  zh: 'zh-CN',
  ja: 'ja',
};

export function isLang(v: string | undefined): v is Lang {
  return !!v && (LANGS as readonly string[]).includes(v);
}

/** Pick the best match from Accept-Language, falling back to English. */
export function detectLang(header: string | null): Lang {
  if (!header) return 'en';
  const parts = header
    .split(',')
    .map(p => {
      const [tag, q] = p.trim().split(';q=');
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of parts) {
    if (tag.startsWith('zh-tw') || tag.startsWith('zh-hk') || tag.startsWith('zh-hant')) return 'zh';
    if (tag.startsWith('zh')) return 'zh';
    if (tag.startsWith('ja')) return 'ja';
    if (tag.startsWith('en')) return 'en';
  }
  return 'en';
}
