export const NAVER_DICT_HOME_URL = 'https://korean.dict.naver.com/kovidict/#/main';

export function getNaverDictUrl(query?: string): string {
  const trimmed = query?.trim();
  if (!trimmed) return NAVER_DICT_HOME_URL;
  return `https://korean.dict.naver.com/kovidict/#/search?query=${encodeURIComponent(trimmed)}`;
}
