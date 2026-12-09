import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getDictionary } from '@/app/_i18n/dictionary';
import { localizedMetadata, resolveLang, type LangParams } from '@/app/_i18n/page';
import PageHero from '@/app/components/page-hero';
import ExternalLink from '@/app/components/external-link';
import FeedbackButton from '@/app/components/feedback/feedback-dialog';
import { bandButton, bandYellow, pill, tile } from '@/app/components/tile-style';
import { feedbackTargets } from '@/app/components/feedback/targets';
import { getApps } from '@/app/apps/_lib/apps';
import { appTheme } from '@/app/apps/_lib/app-theme';

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = await resolveLang(params);
  const t = getDictionary(lang).apps;
  return localizedMetadata(lang, '/apps', { title: t.metaTitle, description: t.metaDescription });
}

// 앱 목록 — 앱마다 그 앱 색의 큰 카드(아이콘·다른 나라 이름·설명·기기와 가격). 받을 수 있는 앱을 먼저.
// 2026-11-29 개편: 홈 앱 카드와 같은 방식 — 카드 어디를 눌러도 앱 소개로 가고(「자세히」 버튼은 같은 곳이라 뺌),
// 스토어 버튼과 지원·처리방침은 그 위에 따로 누른다. 머리 칸의 숫자는 모노 장부.
export default async function AppsIndex({ params }: LangParams) {
  const lang = await resolveLang(params);
  const dict = getDictionary(lang);
  const t = dict.apps;
  const home = dict.home;
  const apps = [...getApps(lang)].sort((a, b) => Number(!a.appStoreUrl) - Number(!b.appStoreUrl));
  const available = apps.filter((a) => a.appStoreUrl).length;
  const ledger: [string, number, string][] = [
    ['all', apps.length, t.countAll(apps.length)],
    ['store', available, t.countStore(available)],
    ['soon', apps.length - available, t.countUpcoming(apps.length - available)],
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-4 px-4 pb-14 pt-4 lg:gap-5">
      <PageHero
        prompt={t.prompt}
        title={t.title}
        lead={t.lead}
        aside={
          <ul aria-label={t.countsAria} className="flex flex-[1_1_220px] flex-wrap gap-x-4 gap-y-1 font-brand text-[13px] lg:max-w-[240px] lg:flex-col lg:gap-0 lg:text-[14px]">
            {ledger.map(([key, n, spoken]) => (
              <li key={key} className="flex items-baseline gap-1.5 lg:justify-between lg:border-b lg:border-[#1B1B1B]/15 dark:lg:border-white/10 lg:py-2 lg:last:border-b-0">
                <span aria-hidden="true" className="text-[#6B5F4C] dark:text-[#8F887B]">
                  {key}
                </span>
                <span aria-hidden="true" className="font-extrabold tabular-nums text-[#B23C0A] dark:text-[#FF8A3D] lg:text-[20px]">
                  <span className="m-count" style={{ '--to': n } as React.CSSProperties}>
                    {n}
                  </span>
                </span>
                <span className="sr-only">{spoken}</span>
              </li>
            ))}
          </ul>
        }
      />

      <ul className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        {apps.map((app) => {
          const c = appTheme(app.slug);
          const badge = app.appStoreUrl ? home.badgeStore : app.upcoming === 'polishing' ? home.badgePolishing : home.badgeSoon;
          const facts = app.facts.filter((f) => f.label !== app.facts[1]?.label).map((f) => f.value);
          const support = app.links.find((l) => l.href.endsWith('/support'));
          const sub = [support, app.privacy].filter((l): l is NonNullable<typeof l> => Boolean(l));
          return (
            <li key={app.slug} className="min-w-0">
              <article className={`app-card ${tile} relative flex h-full flex-wrap items-start gap-5 ${c.tile} ${c.text}`}>
                <Image src={app.icon} alt="" width={112} height={112} sizes="112px" className="m-icon h-20 w-20 rounded-[20px] shadow-[0_8px_20px_rgba(27,27,27,.18)] sm:h-24 sm:w-24 sm:rounded-[22px]" />
                <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-2">
                  <span className={`self-start rounded-full px-3 py-1 text-[13px] ${c.chip}`}>{badge}</span>
                  <h2 className="font-display text-[28px] leading-tight sm:text-[30px]">
                    <Link href={app.href} className="card-link">
                      {app.name}
                    </Link>
                  </h2>
                  {app.altNames.length > 0 ? <p className={`text-[13px] ${c.sub}`}>{app.altNames.join(' · ')}</p> : null}
                  <p className={`text-[15px] leading-relaxed ${c.sub}`}>{app.description}</p>
                  <p className={`text-[13px] ${c.sub}`}>{facts.join(' · ')}</p>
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
        })}
      </ul>

      <section className={`${tile} mt-2 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 ${bandYellow}`}>
        <div className="min-w-0 flex-[1_1_420px]">
          <h2 className="font-display text-[24px] leading-tight sm:text-[26px]">{t.ideaTitle}</h2>
          <p className="mt-1.5 text-[15px]">{t.ideaBody}</p>
        </div>
        <FeedbackButton lang={lang} apps={feedbackTargets(apps)} className={bandButton}>
          {dict.feedback.title}
        </FeedbackButton>
      </section>
    </div>
  );
}
