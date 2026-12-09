import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import ExternalLink from '@/app/components/external-link';
import FeedbackButton from '@/app/components/feedback/feedback-dialog';
import { feedbackTargets } from '@/app/components/feedback/targets';
import { courseTarget } from '@/app/components/feedback/course-targets';
import { getApps } from '@/app/apps/_lib/apps';
import { bandButton, bandYellow, monoLabel, pill, tile } from '@/app/components/tile-style';
import { coursePath, LEARN_BASE, type Course } from '../_lib/courses';
import LectureToc from './lecture-toc';
import { TocCloseButton, TocOpenButton } from './toc-toggle';
import { TOC_KEY } from './toc-key';
import './lecture-shell.css';
import '../_content/system-design/lecture.css';
import '../_content/notion.css';

interface LectureShellProps {
  course: Course;
  /** 목차에서 표시할 지금 항목(주소 번호 또는 'glossary') */
  current: string;
  /** 휴대폰 목차 버튼에 보이는 지금 위치 */
  where: string;
  children: ReactNode;
}

/** 강의 자료 영상·용어 사전 페이지의 공통 틀: 머리 띠, 목차(넓은 화면 왼쪽, 좁은 화면 접힘), 본문 카드, 의견 띠 */
export default function LectureShell({ course, current, where, children }: LectureShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-3 px-4 pb-14 pt-4 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[28px] bg-[#EADFC8] px-6 py-5 text-[#1B1B1B] ring-1 ring-[#DDD0B4] sm:px-8 dark:bg-[#221F1B] dark:text-[#F5F2EA] dark:ring-white/10">
        <div className="min-w-0">
          {/* 경로 표시: 누르면 강의 목록, 이 강의 첫 페이지로 간다 */}
          <nav aria-label="현재 위치" className="font-brand text-[12px] font-extrabold uppercase tracking-[.08em] text-[#B8B0A0]">
            {'// '}
            <Link href={LEARN_BASE} className="underline-offset-4 hover:text-[#B23C0A] dark:hover:text-[#FF8A3D] hover:underline">
              learn
            </Link>
            {' / '}
            <Link href={coursePath(course.slug)} className="underline-offset-4 hover:text-[#B23C0A] dark:hover:text-[#FF8A3D] hover:underline">
              {course.slug}
            </Link>
          </nav>
          <Link href={coursePath(course.slug)} className="mt-1 block text-[18px] font-bold leading-snug hover:text-[#B23C0A] dark:hover:text-[#FF8A3D] sm:text-[20px]">
            {course.title}
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={LEARN_BASE} className={`${pill} border border-[#1B1B1B]/35 text-[#1B1B1B] hover:bg-[#1B1B1B]/5 dark:border-[#5A554C] dark:text-[#F5F2EA] dark:hover:bg-white/10`}>
            <span aria-hidden="true" className="mr-1">←</span>강의 목록
          </Link>
          <ExternalLink href={course.url} lang="ko" className={`${pill} bg-primary font-bold text-primary-foreground`}>
            인프런 강의 보기
          </ExternalLink>
        </div>
      </div>

      {/* 좁은 화면: 목차를 접어 둔다 */}
      <details className="rounded-[24px] border border-border bg-card lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-5 text-[15px]">
          <span>
            <b>목차</b> · {where}
          </span>
          <ChevronDown aria-hidden="true" className="h-4 w-4" />
        </summary>
        <div className="px-3 pb-3">
          <LectureToc course={course} current={current} />
        </div>
      </details>

      {/* 목차를 접어 둔 상태를 그리기 전에 적용해 깜빡이지 않게 한다 */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(localStorage.getItem('${TOC_KEY}')==='closed')document.documentElement.dataset.lectureToc='closed'}catch(e){}`,
        }}
      />
      <div className="lec-grid grid items-start gap-3 sm:gap-4">
        <aside className="lec-aside sticky top-20 hidden max-h-[calc(100vh-6rem)] overflow-y-auto rounded-[28px] border border-border bg-card p-4 lg:block">
          <div className="mb-2 ml-2.5 flex items-center justify-between">
            <p className={monoLabel}>{'// chapters'}</p>
            <TocCloseButton />
          </div>
          <LectureToc course={course} current={current} />
        </aside>
        {/* 목차를 접었을 때 남는 좁은 막대: 누르면 다시 펼친다 */}
        <div className="lec-rail sticky top-20 hidden rounded-[20px] border border-border bg-card">
          <TocOpenButton />
        </div>
        {/* 긴 본문 카드라 공통 타일의 떠오름·들림 효과(m-tile)는 쓰지 않는다 */}
        <article className="min-w-0 rounded-[28px] border border-border bg-card p-6 text-card-foreground sm:p-9">{children}</article>
      </div>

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
