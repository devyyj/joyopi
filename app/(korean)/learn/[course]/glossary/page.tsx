import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { monoLabel } from '@/app/components/tile-style';
import LectureShell from '../../_components/lecture-shell';
import { courses, findCourse, rewriteLinks } from '../../_lib/courses';

interface GlossaryParams {
  params: Promise<{ course: string }>;
}

// 용어 사전이 있는 강의만 만든다
export const dynamicParams = false;
export const generateStaticParams = () => courses.filter((c) => c.glossary).map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: GlossaryParams): Promise<Metadata> {
  const course = findCourse((await params).course);
  if (!course) return {};
  return { title: `용어 사전 — ${course.title}`, description: '강의에 나오는 용어를 주제별로 모은 사전' };
}

export default async function GlossaryPage({ params }: GlossaryParams) {
  const course = findCourse((await params).course);
  const glossary = course?.glossary;
  if (!course || !glossary) notFound();
  return (
    <LectureShell course={course} current="glossary" where="용어 사전">
      <p className={monoLabel}>{'// glossary'}</p>
      <h1 className="mt-1.5 text-[26px] font-extrabold leading-snug sm:text-[30px]">용어 사전</h1>
      {glossary.lead ? <p className="mt-2 text-[15px] text-muted" dangerouslySetInnerHTML={{ __html: glossary.lead }} /> : null}
      <div className="lecture mt-6 flex flex-col gap-8">
        {glossary.videos.map((g, i) => (
          <section key={g.no} aria-labelledby={`gl-${i}`}>
            <h2 id={`gl-${i}`} className="mb-3 text-[20px] font-extrabold">
              {g.no} · {g.title}
            </h2>
            <div className="vbody" dangerouslySetInnerHTML={{ __html: rewriteLinks(g.body) }} />
          </section>
        ))}
      </div>
    </LectureShell>
  );
}
