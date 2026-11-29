'use client';

import { usePathname } from 'next/navigation';
import { LANGS, LANG_NAMES, type Lang } from '@/app/_i18n/config';
import { languageHref } from './language-switcher';

/** 푸터의 언어 목록(지금 언어는 주황 점). 같은 페이지의 다른 언어로 간다(헤더 KO▾와 같은 주소) */
export default function FooterLanguages({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname() ?? '/';
  return (
    <nav aria-label={label}>
      <h2 className="text-[13px] font-bold text-foreground">{label}</h2>
      <ul className="mt-2 flex flex-col">
        {LANGS.map((target) => (
          <li key={target}>
            <a
              href={languageHref(pathname, target)}
              hrefLang={target}
              lang={target}
              aria-current={target === lang ? 'true' : undefined}
              className={`inline-flex min-h-8 items-center gap-2 text-[14px] hover:underline ${target === lang ? 'font-bold' : ''}`}
            >
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${target === lang ? 'bg-primary' : 'bg-transparent'}`} />
              {LANG_NAMES[target]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
