// 사이트 메뉴 — 헤더(getNavItems)와 푸터(getFooterNavItems).
// 에코(/echo)는 일부러 넣지 않는다. 주소를 아는 사람만 직접 들어간다.
// 문의는 메일로 받는다. 방법은 지원(/support)에 적는다.
// 앱은 언어별 주소(/{lang}/apps), 소개·소식·지원·약관·정책은 한국어 페이지(언어 없는 주소)다.
import { localePath, type Lang } from '@/app/_i18n/config';
import { getDictionary } from '@/app/_i18n/dictionary';
import { getApps } from '@/app/apps/_lib/apps';
import { YOUTUBE_CHANNEL_URL } from '@/utils/youtube/feed';
import { INFLEARN_PROFILE_URL } from '@/utils/inflearn/profile';

export interface SiteLink {
  label: string;
  href: string;
  /** 링크한 페이지가 한국어로만 있으면 'ko' (hrefLang) */
  hrefLang?: Lang;
  /** 사이트 밖(유튜브·인프런) */
  external?: boolean;
}

/** 헤더 대표 메뉴(2026-11-29 홈 개편): 앱 · 영상·강의(홈 #media) · 소식 · 소개. 지원은 앱 카드와 푸터에 둔다 */
export const getNavItems = (lang: Lang): SiteLink[] => {
  const t = getDictionary(lang).nav;
  const ko = lang === 'ko' ? undefined : 'ko';
  return [
    { label: t.apps, href: localePath(lang, '/apps') },
    { label: t.media, href: `${localePath(lang, '/')}#media` },
    { label: t.news, href: '/news', hrefLang: ko },
    { label: t.about, href: '/about', hrefLang: ko },
  ];
};

/** 푸터 메뉴: 앱 · 유튜브 · 강의(사이트 밖) · 소식 · 지원 · 소개 */
export const getFooterNavItems = (lang: Lang): SiteLink[] => {
  const t = getDictionary(lang).nav;
  const ko = lang === 'ko' ? undefined : 'ko';
  return [
    { label: t.apps, href: localePath(lang, '/apps') },
    { label: t.youtube, href: YOUTUBE_CHANNEL_URL, external: true },
    { label: t.courses, href: INFLEARN_PROFILE_URL, external: true },
    { label: t.news, href: '/news', hrefLang: ko },
    { label: t.support, href: '/support', hrefLang: ko },
    { label: t.about, href: '/about', hrefLang: ko },
  ];
};

export const getPolicyLinks = (lang: Lang): SiteLink[] => [
  { label: getDictionary(lang).footer.policies, href: '/policies', hrefLang: lang === 'ko' ? undefined : 'ko' },
  ...getApps(lang).map((app) => ({ label: `${app.name} ${app.privacy.label}`, href: app.privacy.href })),
];
