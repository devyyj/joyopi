import Link from 'next/link';
import { localePath, type Lang } from '@/app/_i18n/config';
import { getDictionary } from '@/app/_i18n/dictionary';
import { getApps } from '@/app/apps/_lib/apps';
import SiteNav from './site-nav';
import LanguageSwitcher from './language-switcher';
import ThemeToggle from './theme-toggle';
import BrandLogo from './brand/brand-logo';
import FeedbackButton from './feedback/feedback-dialog';
import { feedbackTargets } from './feedback/targets';
import { getNavItems } from './site-links';

/** 공통 헤더: 로고, 대표 메뉴, 의견 보내기, 라이트·다크 전환, 언어 전환. 로그인은 없다. 높이는 64px로 고정하고, 스크롤하면 아래 선만 나타난다(globals.css). */
const MainHeader = ({ lang }: { lang: Lang }) => {
  const t = getDictionary(lang);
  return (
    <header className="site-header sticky top-0 z-50 w-full border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      {/* 키보드 사용자가 메뉴를 건너뛰어 본문으로 바로 가는 링크(포커스를 받을 때만 보인다) */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[70] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-full focus:bg-foreground focus:px-4 focus:text-background"
      >
        {t.nav.skipToContent}
      </a>
      <div className="relative mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-3 px-4">
        <Link
          href={localePath(lang, '/')}
          aria-label={t.site.homeAria}
          className="flex shrink-0 items-center transition-opacity hover:opacity-80 active:scale-95"
        >
          <BrandLogo className="h-6 w-auto" />
        </Link>

        <div className="flex min-w-0 items-center gap-1.5 md:gap-2">
          <SiteNav items={getNavItems(lang)} labels={t.nav} />
          <FeedbackButton
            lang={lang}
            apps={feedbackTargets(getApps(lang))}
            className="hidden min-h-11 cursor-pointer items-center rounded-full bg-[#1B1B1B] px-4 text-[15px] text-[#F5F2EA] sm:inline-flex dark:bg-[#F5F2EA] dark:text-[#1B1B1B]"
          >
            {t.nav.feedback}
          </FeedbackButton>
          <ThemeToggle labels={t.nav} />
          <LanguageSwitcher lang={lang} label={t.nav.language} />
        </div>
      </div>
    </header>
  );
};

export default MainHeader;
