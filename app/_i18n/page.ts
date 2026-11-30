import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FALLBACK_LANG, LANGS, isLang, localePath, type Lang } from './config';

/** `app/[lang]/…` 페이지·레이아웃이 받는 params */
export interface LangParams {
  params: Promise<{ lang: string }>;
}

/** params에서 언어를 꺼낸다. 지원하지 않는 언어면 404 */
export const resolveLang = async (params: LangParams['params']): Promise<Lang> => {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
};

/**
 * 언어별 페이지의 메타데이터. canonical은 지금 언어 주소, hreflang 대체 주소는 세 언어,
 * x-default는 기본 언어(한국어) 주소다. 언어 없는 예전 주소는 307 리다이렉트라 x-default로 쓰면
 * Google이 그 주소를 표준으로 골라 언어별 페이지가 「중복 페이지」로 빠진다(Search Console 2026-11-29).
 */
export const localizedMetadata = (
  lang: Lang,
  path: string,
  { title, description }: { title: string; description?: string },
): Metadata => ({
  title,
  ...(description ? { description } : {}),
  alternates: {
    canonical: localePath(lang, path),
    languages: {
      ...Object.fromEntries(LANGS.map((l) => [l, localePath(l, path)])),
      'x-default': localePath(FALLBACK_LANG, path),
    },
  },
});
