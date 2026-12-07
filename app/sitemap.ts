import type { MetadataRoute } from 'next';
import { FALLBACK_LANG, LANGS, localePath } from '@/app/_i18n/config';

// 검색엔진용 사이트맵(/sitemap.xml). robots.ts가 이 주소를 알린다.
// 언어 없는 예전 주소(307)는 넣지 않고 실제 페이지만 넣는다. 메아리(/echo)는 noindex라 뺀다.

const SITE = 'https://joyopi.com';

/** `app/[lang]/` 아래 페이지의 언어 없는 경로. 새 언어별 페이지를 만들면 여기에 더한다(sitemap.test.ts가 빠진 것을 잡는다) */
export const LOCALIZED_PATHS = [
  '/',
  '/apps',
  '/apps/rockgazing',
  '/apps/rockgazing/privacy',
  '/apps/rockgazing/support',
  '/apps/agirok',
  '/apps/agirok/privacy',
  '/apps/agirok/support',
  '/apps/agirok/delete-account',
  '/apps/agirok/terms',
  '/apps/likeloop',
  '/apps/likeloop/privacy',
  '/apps/likeloop/support',
  '/apps/likeloop/delete-account',
  '/apps/likeloop/terms',
  '/apps/mudang',
  '/apps/mudang/privacy',
  '/apps/mudang/support',
  '/apps/mudang/terms',
  '/apps/ssamkejul',
  '/apps/ssamkejul/privacy',
  '/apps/ssamkejul/support',
  '/apps/ssamkejul/delete-account',
  '/apps/ssamkejul/terms',
] as const;

/** `app/(korean)/` 아래 한국어 전용 페이지(주소에 언어가 없다) */
export const KOREAN_PATHS = ['/about', '/news', '/policies', '/support'] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const localized = LOCALIZED_PATHS.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(LANGS.map((l) => [l, `${SITE}${localePath(l, path)}`])),
      'x-default': `${SITE}${localePath(FALLBACK_LANG, path)}`,
    };
    return LANGS.map((lang) => ({ url: `${SITE}${localePath(lang, path)}`, alternates: { languages } }));
  });
  const korean = KOREAN_PATHS.map((path) => ({ url: `${SITE}${path}` }));
  return [...localized, ...korean];
}
