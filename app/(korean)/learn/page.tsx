import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/app/components/page-hero';
import ExternalLink from '@/app/components/external-link';
import { monoLabel, pill, tile } from '@/app/components/tile-style';
import { getInflearnProfile } from '@/app/_data/external';
import { getDictionary } from '@/app/_i18n/dictionary';
import { fallbackCourses, INFLEARN_PROFILE_URL, type Course as InflearnCourse } from '@/utils/inflearn/profile';
import { coursePath, releaseLabel, courses as materials, type Course as Material } from './_lib/courses';

export const metadata: Metadata = {
  title: '강의 — 조요피',
  description: '조요피의 인프런 강의와 강의 자료',
};

// 인프런 숫자·강의 목록은 하루에 한 번 새로 읽는다(app/_data/external.ts)
export const revalidate = 86400;

/** 인프런 강의 한 개와 그 강의 자료를 한 카드로 묶는다 */
interface Entry {
  key: string;
  title: string;
  inflearn: InflearnCourse | null;
  material: Material | null;
}

const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** 인프런 강의 순서대로 자료를 짝짓고, 아직 인프런에 없는 자료(새 강의)는 맨 앞에 둔다 */
const entries = (inflearn: InflearnCourse[]): Entry[] => {
  const paired = inflearn.map((c) => ({
    key: c.slug,
    title: c.title,
    inflearn: c,
    material: materials.find((m) => m.inflearnSlug && decode(m.inflearnSlug) === decode(c.slug)) ?? null,
  }));
  const used = new Set(paired.map((e) => e.material?.slug));
  const only = materials.filter((m) => !used.has(m.slug)).map((m) => ({ key: m.slug, title: m.title, inflearn: null, material: m }));
  return [...only, ...paired];
};

/** 강의 메뉴: 강의마다 인프런 강의와 사이트의 강의 자료를 한 카드로 보여 준다 */
export default async function LearnPage() {
  const t = getDictionary('ko').home;
  const inflearn = await getInflearnProfile('ko');
  const list = entries(inflearn?.courses ?? fallbackCourses('ko'));

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-3 px-4 pb-14 pt-4 sm:gap-4 lg:gap-5">
      <PageHero
        prompt="ls learn"
        title="강의"
        lead={
          <>
            <p>현업에서 부딪힌 문제를 코드와 숫자로 풀어 보는 강의입니다. 영상은 인프런에서 보고, 강의 자료는 이곳에서 함께 봅니다.</p>
            <div className="mt-5">
              <ExternalLink href={INFLEARN_PROFILE_URL} lang="ko" className={`${pill} border border-[#1B1B1B]/35 text-[#1B1B1B] hover:bg-[#1B1B1B]/5 dark:border-[#5A554C] dark:text-[#F5F2EA] dark:hover:bg-white/10`}>
                인프런 강사 페이지
              </ExternalLink>
            </div>
          </>
        }
        aside={
          inflearn ? (
            <p className="font-brand text-[14px] text-[#4A4438] dark:text-[#DDD6C8]">{t.courseStats(inflearn.stats.students, inflearn.stats.rating, inflearn.stats.reviews)}</p>
          ) : null
        }
      />

      <h2 className={`${monoLabel} mx-1.5 mt-2`}>{`// courses · ${list.length}`}</h2>
      <ul className="flex flex-col gap-3 sm:gap-4">
        {list.map(({ key, title, inflearn: c, material: m }) => (
          <li key={key} className={`${tile} flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border border-border bg-card text-card-foreground`}>
            <div className="min-w-0 flex-[1_1_480px]">
              <p className="flex flex-wrap items-center gap-2 text-[12px] font-bold">
                {c ? (
                  <span className="rounded-full bg-[#CFE8DC] px-2.5 py-0.5 text-[#1B1B1B] dark:bg-[#1C2823] dark:text-[#A9C7B9]">
                    인프런{t.levels[c.level] ? ` · ${t.levels[c.level]}` : ''}
                  </span>
                ) : (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-muted">인프런 공개 전</span>
                )}
                {m ? (
                  <span className="rounded-full bg-[#FFE3CF] px-2.5 py-0.5 text-[#1B1B1B] dark:bg-[#3A2A20] dark:text-[#F5F2EA]">강의 자료</span>
                ) : null}
                {m?.releasedAt ? (
                  <span className="font-brand text-muted">
                    <time dateTime={m.releasedAt}>{releaseLabel(m.releasedAt)}</time> 출시
                  </span>
                ) : null}
              </p>
              <h3 className="mt-2.5 font-display text-[24px] leading-tight sm:text-[28px]">{title}</h3>
              {m ? <p className="mt-2 text-[15px] text-muted">{m.summary}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {c ? (
                <ExternalLink href={c.url} lang="ko" className={`${pill} bg-[#CFE8DC] font-bold text-[#1B1B1B] dark:bg-[#1C2823] dark:text-[#F5F2EA] dark:ring-1 dark:ring-white/15`}>
                  인프런에서 영상 보기
                </ExternalLink>
              ) : null}
              {m ? (
                <Link href={coursePath(m.slug)} className={`${pill} bg-[#1B1B1B] font-bold text-[#F5F2EA] dark:bg-[#F5F2EA] dark:text-[#1B1B1B]`}>
                  강의 자료 보기 <span aria-hidden="true" className="ml-1">→</span>
                </Link>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
