import Link from 'next/link';
import BusinessInfo from '@/app/apps/_components/business-info';
import type { Lang } from '@/app/_i18n/config';
import { getDictionary } from '@/app/_i18n/dictionary';
import { getFooterNavItems, getPolicyLinks } from './site-links';
import BrandLogo from './brand/brand-logo';
import { NewWindowIcon } from './external-link';
import FooterLanguages from './footer-languages';

const link = 'inline-flex min-h-8 items-center gap-1 text-[14px] text-foreground hover:underline underline-offset-4';

/**
 * 모든 페이지 아래에 붙는 공통 푸터(2026-11-29 개편): 사이트 메뉴 / 약관·정책 / 사업자 정보(그 언어로) / 언어.
 * 폭은 헤더·본문과 같은 1160px. 사업자 정보는 법정 표시라 접지 않는다.
 */
export default function SiteFooter({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang);
  return (
    <footer data-site-footer className="mt-6 border-t border-border bg-secondary">
      <div className="mx-auto grid max-w-[1160px] gap-x-10 gap-y-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_2fr_auto]">
        <div>
          <BrandLogo className="h-5 w-auto" />
          <ul className="mt-3 flex flex-col">
            {getFooterNavItems(lang).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  hrefLang={item.hrefLang}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  className={link}
                >
                  {item.label}
                  {item.external ? (
                    <>
                      <NewWindowIcon className="h-[0.85em] w-[0.85em]" />
                      <span className="sr-only">{dict.nav.newWindow}</span>
                    </>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[13px] font-bold text-foreground">{dict.footer.policies}</h2>
          <ul className="mt-2 flex flex-col">
            {getPolicyLinks(lang).map((item) => (
              <li key={item.href}>
                <Link href={item.href} hrefLang={item.hrefLang} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <BusinessInfo lang={lang} />

        <FooterLanguages lang={lang} label={dict.nav.language} />
      </div>
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-5 text-[12px] text-muted">
        <p>&copy; 2026 JOYOPI. All rights reserved.</p>
        <p aria-hidden="true" className="font-brand font-extrabold">
          <span className="text-primary">&gt;</span> joyopi_
        </p>
      </div>
    </footer>
  );
}
