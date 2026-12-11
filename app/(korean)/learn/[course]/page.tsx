import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHero from '@/app/components/page-hero';
import ExternalLink from '@/app/components/external-link';
import FeedbackButton from '@/app/components/feedback/feedback-dialog';
import { feedbackTargets } from '@/app/components/feedback/targets';
import { courseTarget } from '@/app/components/feedback/course-targets';
import { getApps } from '@/app/apps/_lib/apps';
import { bandButton, bandYellow, monoLabel, pill, tile } from '@/app/components/tile-style';
import { coursePath, LEARN_BASE, releaseLabel, courses, findCourse, itemPath } from '../_lib/courses';

interface CourseParams {
  params: Promise<{ course: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: CourseParams): Promise<Metadata> {
  const course = findCourse((await params).course);
  if (!course) return {};
  return { title: `${course.title} 강의 자료 — 조요피`, description: course.summary };
}

export default async function CoursePage({ params }: CourseParams) {
  const course = findCourse((await params).course);
  if (!course) notFound();
  const first = course.chapters[0].videos[0];
  const single = course.chapters.length === 1;
  // 목차 단계: 한 장짜리는 쪽마다, 여러 장이면 큰 장마다, 용어 사전은 마지막 단계
  const steps: { key: string; mark: string; label?: string; title: string; href: string }[] = single
    ? course.chapters[0].videos.map((v, i) => {
        const m = v.title.match(/^(\d+단계):\s*(.+)$/);
        return { key: v.slug, mark: String(i + 1).padStart(2, '0'), label: m?.[1], title: m ? m[2] : v.title, href: itemPath(course.slug, v.slug) };
      })
    : course.chapters.map((ch, i) => {
        const [head, sub] = ch.title.split(/:\s*/);
        return {
          key: ch.id,
          // 장 번호는 1부터: 제목 앞 번호(「1. 시작하기」)를 쓰고, 없으면 순서 + 1
          mark: (ch.title.match(/^(\d+)\./)?.[1] ?? String(i + 1)).padStart(2, '0'),
          label: sub,
          title: head.replace(/^\d+\.\s*/, ''),
          href: itemPath(course.slug, ch.videos[0].slug),
        };
      });
  if (course.glossary) steps.push({ key: 'glossary', mark: '+', label: '강의에 나오는 용어를 주제별로 모았습니다', title: '용어 사전', href: `${coursePath(course.slug)}/glossary` });
  // 모든 강의가 같은 숫자 하나: 목차 단계(챕터) 수. 영상·과제 수는 보여 주지 않는다(2026-12-09 사용자 결정)
  const chapterCount = single ? course.chapters[0].videos.length : course.chapters.length;
  const stats: [string, number][] = [['chapters', chapterCount]];

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-3 px-4 pb-14 pt-4 sm:gap-4 lg:gap-5">
      <PageHero
        prompt={`cat learn/${course.slug}`}
        title={course.title}
        lead={
          <>
            <p>{course.summary} 이 페이지는 인프런 강의의 강의 자료입니다.</p>
            {course.releasedAt ? (
              <p className="mt-2 font-brand text-[13px] text-[#B8B0A0]">
                인프런 출시 <time dateTime={course.releasedAt}>{releaseLabel(course.releasedAt)}</time>
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <ExternalLink href={course.url} lang="ko" className={`${pill} bg-primary font-bold text-primary-foreground`}>
                인프런 강의 보기
              </ExternalLink>
              <Link href={itemPath(course.slug, first.slug)} className={`${pill} border border-[#1B1B1B]/35 text-[#1B1B1B] hover:bg-[#1B1B1B]/5 dark:border-[#5A554C] dark:text-[#F5F2EA] dark:hover:bg-white/10`}>
                자료 처음부터 읽기
              </Link>
              <Link href={LEARN_BASE} className={`${pill} border border-[#1B1B1B]/35 text-[#1B1B1B] hover:bg-[#1B1B1B]/5 dark:border-[#5A554C] dark:text-[#F5F2EA] dark:hover:bg-white/10`}>
                <span aria-hidden="true" className="mr-1">←</span>강의 목록
              </Link>
            </div>
          </>
        }
        aside={
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 font-brand">
            {stats.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[12px] text-[#B8B0A0]">{k}</dt>
                <dd className="text-[30px] font-extrabold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        }
      />

      {/* 모든 강의를 같은 형식으로: 번호를 단 세로 단계. 장이 여러 개면 큰 장만 보여 준다(세부 영상은 각 자료 페이지 목차에서) */}
      <section aria-labelledby="toc">
        <h2 id="toc" className={`${monoLabel} mx-1.5 mb-3 mt-2`}>{`// chapters · ${chapterCount}`}</h2>
        <ol className={`${tile} flex flex-col border border-border bg-card px-4 py-3 text-card-foreground sm:px-6 sm:py-4`}>
          {steps.map((st, i) => (
            <li key={st.key} className="relative">
              {i < steps.length - 1 ? <span aria-hidden="true" className="absolute -bottom-[30px] left-[19px] top-[30px] w-0.5 bg-border" /> : null}
              <Link href={st.href} className="group flex items-center gap-4 rounded-[14px] py-2.5 pr-2">
                <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EADFC8] font-brand text-[14px] font-bold tabular-nums text-[#6B5F4C] ring-1 ring-[#DDD0B4] transition-colors group-hover:bg-[#B23C0A] group-hover:text-[#FFF7EE] group-hover:ring-[#B23C0A] dark:bg-[#2A2622] dark:text-[#C9BFAE] dark:ring-white/10 dark:group-hover:bg-[#FF8A3D] dark:group-hover:text-[#1B1B1B]">
                  {st.mark}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  {st.label ? <span className="text-[12px] text-muted">{st.label}</span> : null}
                  <span className="text-[17px] font-semibold leading-snug text-[#2E2A25] group-hover:text-[#B8440A] dark:text-[#ECE6DA] dark:group-hover:text-[#FF8A3D] sm:text-[18px]">{st.title}</span>
                </span>
                <span aria-hidden="true" className="text-muted group-hover:text-[#B8440A] dark:group-hover:text-[#FF8A3D]">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${tile} ${bandYellow} flex flex-wrap items-center justify-between gap-4`}>
        <div className="min-w-0 flex-[1_1_320px]">
          <p className="font-display text-[22px]">자료에서 막힌 곳, 틀린 곳이 있나요?</p>
          <p className="mt-1 text-[15px]">편하게 알려 주세요. 꼼꼼히 확인해서 자료를 고쳐 두겠습니다.</p>
        </div>
        <FeedbackButton lang="ko" apps={feedbackTargets(getApps('ko'))} initial={courseTarget(course.slug)} className={bandButton}>
          의견 보내기
        </FeedbackButton>
      </section>
    </div>
  );
}
