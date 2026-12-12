import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { preload } from 'react-dom';
import { Play } from 'lucide-react';
import { getDictionary } from '@/app/_i18n/dictionary';
import { localizedMetadata, resolveLang, type LangParams } from '@/app/_i18n/page';
import { getApps, type AppEntry } from '@/app/apps/_lib/apps';
import { appTheme } from '@/app/apps/_lib/app-theme';
import { getInflearnProfile, getYoutubeHighlights } from '@/app/_data/external';
import { getHomeNews } from '@/app/_data/home-news';
import FeedbackButton from '@/app/components/feedback/feedback-dialog';
import ExternalLink, { NewWindowIcon } from '@/app/components/external-link';
import VisitorLine from '@/app/components/visitor-line';
import { bandButton, bandYellow, monoLabel, pill, tile } from '@/app/components/tile-style';
import type { Lang } from '@/app/_i18n/config';
import { feedbackTargets } from '@/app/components/feedback/targets';
import { YOUTUBE_CHANNEL_URL } from '@/utils/youtube/feed';
import { fallbackCourses, inflearnProfileUrl } from '@/utils/inflearn/profile';

// 유튜브 최근 영상을 1시간마다 새로 반영한다(인프런 숫자는 app/_data/external.ts에서 하루 한 번).
export const revalidate = 3600;

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const { title, description } = getDictionary(lang).site;
  return localizedMetadata(lang, '/', { title, description });
}

/** 언어마다 미리 받을 제목 글꼴 파일(public/fonts, scripts/hero-fonts.mjs로 만든다) */
const HERO_FONTS: Record<Lang, string[]> = {
  ko: ['hero-ko.woff2'],
  ja: ['hero-latin.woff2', 'hero-ja.woff2'],
  en: ['hero-latin.woff2'],
};

// 타일·알약·모노 라벨은 사이트 공통(app/components/tile-style.ts)
const label = monoLabel;

type HomeText = ReturnType<typeof getDictionary>['home'];

/** 출시한 앱 카드. 카드 어디를 눌러도 앱 소개로 가고(앱 이름 링크를 카드 전체로 넓힘), 스토어·지원·처리방침은 그 위에 따로 누른다 */
function AppCard({ app, t, lang }: { app: AppEntry; t: HomeText; lang: Lang }) {
  const c = appTheme(app.slug);
  const support = app.links.find((l) => l.href.endsWith('/support'));
  const sub = [support, app.privacy].filter((l): l is NonNullable<typeof l> => Boolean(l));
  return (
    <li className="min-w-0">
      <article className={`app-card ${tile} relative flex h-full gap-4 sm:flex-col sm:gap-3 ${c.tile} ${c.text}`}>
        <Image
          src={app.icon}
          alt=""
          width={64}
          height={64}
          sizes="64px"
          className="m-icon h-14 w-14 shrink-0 rounded-[16px] shadow-[0_6px_16px_rgba(27,27,27,.18)] sm:h-16 sm:w-16 sm:rounded-[18px]"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h3 className="font-display text-[24px] leading-tight sm:text-[26px]">
            <Link href={app.href} className="card-link">
              {app.name}
            </Link>
          </h3>
          <p className={`text-[15px] leading-relaxed ${c.sub}`}>{app.description}</p>
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-2">
            {app.appStoreUrl ? (
              <ExternalLink href={app.appStoreUrl} lang={lang} className={`${pill} relative z-10 ${c.button}`}>
                <span className="sr-only">{app.name}</span>
                {` ${t.getApp}`}
              </ExternalLink>
            ) : null}
            <span className={`relative z-10 flex flex-wrap items-center text-[13px] ${c.sub}`}>
              {sub.map((l, i) => (
                <span key={l.href} className="inline-flex items-center">
                  {i > 0 ? <span aria-hidden="true" className="px-1">·</span> : null}
                  <Link href={l.href} className="m-link inline-flex min-h-8 items-center">
                    <span className="sr-only">{app.name}</span>
                    {` ${l.label}`}
                  </Link>
                </span>
              ))}
            </span>
          </div>
        </div>
      </article>
    </li>
  );
}

/** 아직 받을 수 없는 앱: 출시 앱보다 낮은 비중의 얇은 띠. 띠 전체가 앱 소개로 간다 */
function UpcomingBand({ app, t }: { app: AppEntry; t: HomeText }) {
  const c = appTheme(app.slug);
  return (
    <article className={`app-card m-tile relative flex items-center gap-3 rounded-[20px] px-4 py-3 sm:gap-4 sm:px-5 ${c.tile} ${c.text}`}>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold ${c.chip}`}>
        {app.upcoming === 'polishing' ? t.badgePolishing : t.badgeSoon}
      </span>
      <Image src={app.icon} alt="" width={32} height={32} sizes="32px" className="order-first h-8 w-8 shrink-0 rounded-[9px]" />
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
        <h3 className="font-display text-[19px] leading-tight">
          <Link href={app.href} className="card-link">
            {app.name}
          </Link>
        </h3>
        <p className={`hidden min-w-0 text-[14px] sm:block ${c.sub}`}>{app.description}</p>
      </div>
      <span aria-hidden="true" className="shrink-0 text-lg">
        →
      </span>
    </article>
  );
}

// 홈 — 조요피는 회사가 아니라 사람(온라인 활동명)으로 소개한다. 스토어의 「개발자 웹사이트」로 쓰인다.
// 2026-11-29 홈 개편(전문가 4명 토론 합의, 콘셉트 「작업실 장부」): 인사 → 앱(출시 앱 카드 + 준비 중 띠) →
// 영상·강의(#media: 왼쪽 유튜브, 오른쪽 강의·소식) → 의견 띠.
export default async function Home({ params }: LangParams) {
  const lang = await resolveLang(params);
  const dict = getDictionary(lang);
  const t = dict.home;
  const apps = getApps(lang);
  const released = apps.filter((a) => a.appStoreUrl);
  const upcoming = apps.filter((a) => !a.appStoreUrl);
  const [youtube, inflearn] = await Promise.all([getYoutubeHighlights(), getInflearnProfile(lang)]);
  const courses = inflearn?.courses ?? fallbackCourses(lang);
  const news = getHomeNews(lang);
  const newWindow = dict.nav.newWindow;

  // 제목 글꼴(제목 글자만 담은 작은 파일)을 그 언어 것만 미리 받는다(app/globals.css 「joyopi-hero」)
  for (const file of HERO_FONTS[lang]) preload(`/fonts/${file}`, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });

  // 인사의 장부 통계. 키는 모노 영문(화면), 낭독은 그 언어 이름. 수강생은 인프런을 못 읽으면 뺀다
  const ledger: [string, string, number][] = [
    ['apps', t.statApps, released.length],
    ...(upcoming.length ? [['soon', t.statSoon, upcoming.length] as [string, string, number]] : []),
    ['courses', t.statCourses, courses.length],
    ...(inflearn ? [['students', t.statStudents, inflearn.stats.students] as [string, string, number]] : []),
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-3 px-4 pb-14 pt-4 sm:gap-4 lg:gap-5">
      <div aria-hidden="true" className="m-progress" />

      {/* 인사 */}
      <section className="m-hero flex flex-wrap items-end justify-between gap-x-10 gap-y-6 rounded-[28px] bg-[#EADFC8] p-6 text-[#1B1B1B] ring-1 ring-[#DDD0B4] sm:p-9 lg:px-11 lg:py-10 dark:bg-[#221F1B] dark:text-[#F5F2EA] dark:ring-white/10">
        <div className="min-w-0 flex-[999_1_420px]">
          <p aria-hidden="true" className="font-brand text-base font-extrabold text-[#B23C0A] dark:text-[#FF8A3D]">
            <span className="m-type">&gt; hello_</span>
          </p>
          <h1 className={`hero-title mt-3 text-[32px] leading-[1.15] min-[400px]:text-[36px] ${t.title[1].length > 10 ? 'sm:text-[44px] lg:text-[52px]' : 'sm:text-[56px] lg:text-[64px]'}`}>
            {t.title[0]}
            <br />
            {t.title[1]}
            <span aria-hidden="true" className="cursor-blink ml-[0.12em] inline-block h-[0.12em] w-[0.5em] bg-[#E8590C]" />
          </h1>
          <p className="mt-3 max-w-[520px] text-[16px] leading-relaxed text-[#4A4438] dark:text-[#DDD6C8] sm:text-[17px]">{t.intro}</p>
          <VisitorLine />
        </div>
        <dl
          aria-label={t.statsAria}
          className="flex flex-[1_1_220px] flex-wrap gap-x-4 gap-y-1 font-brand text-[13px] lg:max-w-[260px] lg:flex-col lg:gap-0 lg:text-[14px]"
        >
          {ledger.map(([key, name, n]) => (
            <div key={key} className="flex items-baseline gap-1.5 lg:justify-between lg:border-b lg:border-[#1B1B1B]/15 dark:lg:border-white/10 lg:py-2 lg:last:border-b-0">
              <dt className="text-[#6B5F4C] dark:text-[#8F887B]">
                <span aria-hidden="true">{key}</span>
                <span className="sr-only">{name}</span>
              </dt>
              <dd className="font-extrabold tabular-nums text-[#B23C0A] dark:text-[#FF8A3D] lg:text-[20px]">
                {/* 화면에는 0부터 세어 올라가는 숫자를 CSS로 그리고, 글자 자체는 처음부터 실제 값이다 */}
                <span className="m-count" style={{ '--to': n } as React.CSSProperties}>
                  {n}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 앱 */}
      <section aria-labelledby="apps-title" className="mt-4 flex flex-col gap-3 sm:gap-4">
        <h2 id="apps-title" className={label}>
          <span aria-hidden="true">{`// apps · ${released.length}`}</span>
          <span className="sr-only">{t.appsTitle}</span>
        </h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {released.map((app) => (
            <AppCard key={app.slug} app={app} t={t} lang={lang} />
          ))}
        </ul>
        {upcoming.map((app) => (
          <UpcomingBand key={app.slug} app={app} t={t} />
        ))}
      </section>

      {/* 영상·강의와 새 소식: 왼쪽 유튜브(두 줄 높이), 오른쪽 위 강의·아래 소식 */}
      <div id="media" className="mt-4 grid scroll-mt-20 grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12 lg:gap-5">
        <section id="youtube" className={`${tile} news-tile flex scroll-mt-20 flex-col gap-4 bg-card text-card-foreground lg:col-span-7`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E8590C]">
                <Play className="h-6 w-6 fill-white text-white" />
              </span>
              <div>
                <h2 className="font-display text-[28px] leading-tight">{t.youtube}</h2>
                <p className="mt-0.5 text-[15px] text-muted">{t.youtubeLead}</p>
              </div>
            </div>
            <ExternalLink href={YOUTUBE_CHANNEL_URL} lang={lang} className={`${pill} bg-foreground text-background`}>
              {t.channel}
            </ExternalLink>
          </div>
          {youtube?.latest ? (
            <a href={youtube.latest.url} target="_blank" rel="noopener noreferrer" className="m-card group block">
              <span className="relative block aspect-video overflow-hidden rounded-2xl bg-[#3A2A20]">
                <Image src={youtube.latest.thumbnail} alt="" fill sizes="(min-width: 1160px) 620px, (min-width: 1024px) 55vw, calc(100vw - 80px)" className="m-zoom object-cover" />
              </span>
              <span className="flex justify-between gap-3 px-1 pt-3">
                <span className="text-base leading-snug">
                  {youtube.latest.title} <NewWindowIcon className="ml-0.5 h-[0.85em] w-[0.85em] align-[-0.05em]" />
                  <span className="sr-only">{newWindow}</span>
                </span>
                <span className="shrink-0 text-[13px] font-bold tabular-nums text-[#B8440A] dark:text-[#FF8A3D]">{t.published(youtube.latest.published)}</span>
              </span>
            </a>
          ) : null}
          {youtube && youtube.shorts.length > 0 ? (
            <>
              <h3 className="mt-1 text-sm font-bold">{t.latestShorts}</h3>
              {/* 좁은 화면에서는 가로로 넘긴다(다음 쇼츠가 조금 보이게). 넓으면 세 칸. relative: 안의 sr-only(절대 위치)가 스크롤 상자 밖으로 새어 페이지를 넓히지 않게 */}
              <ul className="relative -mx-6 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-6 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
                {youtube.shorts.map((v) => (
                  <li key={v.id} className="w-[42%] shrink-0 snap-start sm:w-auto">
                    <a href={v.url} target="_blank" rel="noopener noreferrer" className="group block">
                      <span className="relative block aspect-[9/14] overflow-hidden rounded-2xl bg-[#3A2A20]">
                        <Image src={v.thumbnail} alt="" fill sizes="(min-width: 1024px) 190px, (min-width: 640px) 30vw, 42vw" className="object-cover transition-transform group-hover:scale-105" />
                      </span>
                      <span className="mt-1.5 line-clamp-2 block text-[13px] leading-snug">
                        {v.title} <NewWindowIcon className="h-[0.85em] w-[0.85em] align-[-0.05em]" />
                        <span className="sr-only">{newWindow}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {!youtube?.latest && !youtube?.shorts.length ? <p className="text-[15px]">{t.youtubeEmpty}</p> : null}
          {t.koreanContent ? <p className="mt-auto text-[13px] text-muted">{t.koreanContent}</p> : null}
        </section>

        {/* 오른쪽 열: 강의는 내용 높이만, 소식이 남은 높이를 채운다(유튜브와 아래 끝을 맞추고 빈 색 면을 만들지 않는다) */}
        <div className="flex flex-col gap-3 sm:gap-4 lg:col-span-5 lg:gap-5">
        {/* 인프런 강의 */}
        <section id="courses" className={`${tile} flex scroll-mt-20 flex-col gap-3 bg-[#CFE8DC] text-[#1B1B1B] dark:bg-[#1C2823] dark:text-[#F5F2EA] dark:ring-1 dark:ring-white/10`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              {/* 인프런 공식 앱 아이콘(cdn.inflearn.com/dist/icon-192x192.png) */}
              <Image src="/inflearn-logo.png" alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-2xl" />
              <div>
                <h2 className="font-display text-[26px] leading-tight">{t.courses}</h2>
                {inflearn ? <p className="mt-0.5 text-[14px] text-[#2F4F42] dark:text-[#A9C7B9]">{t.courseStats(inflearn.stats.students, inflearn.stats.rating, inflearn.stats.reviews)}</p> : null}
              </div>
            </div>
            <ExternalLink href={inflearnProfileUrl(lang)} lang={lang} className={`${pill} bg-[#1B1B1B] text-[#F5F2EA] dark:bg-[#F5F2EA] dark:text-[#1B1B1B]`}>
              {t.instructorPage}
            </ExternalLink>
          </div>
          <ul className="flex flex-col divide-y divide-[#1B1B1B]/15 dark:divide-white/15">
            {courses.map((c) => (
              <li key={c.slug}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="m-card block py-3">
                  {t.levels[c.level] ? (
                    <span className="text-[12px] font-bold text-[#2F4F42] dark:text-[#A9C7B9]">{t.levels[c.level]}</span>
                  ) : null}
                  <span className="mt-0.5 block text-[16px] leading-snug">
                    {c.title} <NewWindowIcon className="ml-0.5 h-[0.85em] w-[0.85em] align-[-0.05em]" />
                    <span className="sr-only">{newWindow}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {/* 강의 자료(한국어만 있다) */}
          {lang === 'ko' ? (
            <Link href="/learn" className="m-link inline-flex min-h-8 items-center text-[15px] font-bold text-[#2F4F42] dark:text-[#A9C7B9]">
              강의 자료 보기 →
            </Link>
          ) : null}
        </section>

        {/* 새 소식 */}
        <section className={`${tile} news-tile flex-1`}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-[26px]">{t.news}</h2>
            <Link href="/news" hrefLang={lang === 'ko' ? undefined : 'ko'} className="m-link inline-flex min-h-8 items-center text-sm text-[#B8440A] dark:text-[#FF8A3D]">
              {t.seeAll} →
            </Link>
          </div>
          <ul className="mt-2 flex flex-col divide-y divide-border">
            {news.map((n) => (
              <li key={n.key} className="py-2.5">
                <time dateTime={n.date} className="block font-brand text-[12px] tabular-nums text-muted">
                  {n.date}
                </time>
                <Link href={n.href} className="m-link text-[16px]">
                  {n.title}
                </Link>
                {n.summary ? <p className="mt-0.5 line-clamp-1 text-[14px] text-muted">{n.summary}</p> : null}
              </li>
            ))}
          </ul>
        </section>
        </div>
      </div>

      {/* 의견 보내기: 전체 폭의 얇은 띠 */}
      <section className={`${tile} mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 ${bandYellow}`}>
        <div className="min-w-0 flex-[1_1_420px]">
          <h2 className="font-display text-[24px] leading-tight sm:text-[26px]">
            {t.feedbackTitle[0]} {t.feedbackTitle[1]}
          </h2>
          <p className="mt-1.5 text-[15px] leading-relaxed">{t.feedbackBody}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <FeedbackButton lang={lang} apps={feedbackTargets(apps)} className={bandButton}>
            {dict.feedback.title}
          </FeedbackButton>
          <p className="flex flex-wrap items-center gap-x-2 px-2 text-[14px]">
            <span>{t.collab}</span>
            <ExternalLink href="mailto:hello@joyopi.com" lang={lang} className="m-link min-h-11 font-bold">
              hello@joyopi.com
            </ExternalLink>
          </p>
        </div>
      </section>
    </div>
  );
}
