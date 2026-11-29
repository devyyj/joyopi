'use client';

import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { LANGS, LANG_NAMES, localePath, splitLocalePath, type Lang } from '@/app/_i18n/config';

/** 같은 페이지의 다른 언어 주소. 한국어로만 있는 페이지(언어 없는 주소)에서는 그 언어의 홈으로 보낸다. */
export const languageHref = (pathname: string, target: Lang): string => {
  const parts = splitLocalePath(pathname);
  return localePath(target, parts ? parts.path : '/');
};

const POPOVER_ID = 'language-menu';

/**
 * 헤더의 언어 전환(2026-11-29 홈 개편): 지금 언어 버튼 `KO▾` 하나만 두고, 누르면 세 언어 목록을 팝오버로 연다.
 * 팝오버(popover="auto")라 Esc·바깥 누르기로 닫힌다. 언어마다 전체 페이지를 새로 연다(루트 레이아웃이 언어별이라).
 */
export default function LanguageSwitcher({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname() ?? '/';
  return (
    <>
      <button
        type="button"
        popoverTarget={POPOVER_ID}
        aria-label={`${label}: ${LANG_NAMES[lang]}`}
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-0.5 rounded-full px-2.5 font-brand text-[13px] font-extrabold text-foreground hover:bg-secondary"
      >
        {lang.toUpperCase()}
        <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
      <div id={POPOVER_ID} popover="auto" className="lang-popover rounded-2xl border border-border bg-card p-1.5 text-foreground shadow-lg">
        <nav aria-label={label}>
          <ul className="flex flex-col">
            {LANGS.map((target) => (
              <li key={target}>
                <a
                  href={languageHref(pathname, target)}
                  hrefLang={target}
                  lang={target}
                  aria-current={target === lang ? 'true' : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-[15px] whitespace-nowrap hover:bg-secondary ${target === lang ? 'font-bold' : ''}`}
                >
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${target === lang ? 'bg-primary' : 'bg-transparent'}`} />
                  {LANG_NAMES[target]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
