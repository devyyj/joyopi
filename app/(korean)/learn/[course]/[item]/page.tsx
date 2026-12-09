import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { monoLabel } from '@/app/components/tile-style';
import LectureShell from '../../_components/lecture-shell';
import { allItems, findCourse, findItem, itemPath, rewriteLinks } from '../../_lib/courses';

interface ItemParams {
  params: Promise<{ course: string; item: string }>;
}

// 자료는 모두 빌드 때 만든다. 목록에 없는 주소는 404
export const dynamicParams = false;
export const generateStaticParams = () => allItems;

const lookup = async (params: ItemParams['params']) => {
  const { course: c, item: i } = await params;
  const course = findCourse(c);
  const found = course ? findItem(course, i) : null;
  return course && found ? { course, ...found } : null;
};

export async function generateMetadata({ params }: ItemParams): Promise<Metadata> {
  const found = await lookup(params);
  if (!found) return {};
  const { course, item } = found;
  return {
    title: `${item.no ? `${item.no} ` : ''}${item.title} — ${course.title}`,
    description: item.key || course.summary,
  };
}

export default async function LectureItemPage({ params }: ItemParams) {
  const found = await lookup(params);
  if (!found) notFound();
  const { course, chapter, item, prev, next, isFirstInChapter, isLastInChapter } = found;
  const bodyClass = course.style === 'lecture' ? 'lecture' : 'notion-doc';
  // 아티팩트 자료는 「2-4 첫 설계 그림」처럼 콜론 앞만, 노션 자료는 제목 그대로
  const short = (title: string) => (course.style === 'lecture' ? title.split(':')[0] : title);
  const single = course.chapters.length === 1;
  const where = single ? item.no || short(item.title) : `${chapter.short} · ${item.no}`;
  const label = single ? `// ${item.no || course.slug}` : `// ${chapter.short} · ${item.no}`;

  return (
    <LectureShell course={course} current={item.slug} where={where}>
      <p className={monoLabel}>{label}</p>
      <h1 className="mt-1.5 text-[26px] font-extrabold leading-snug sm:text-[30px]">{item.title}</h1>
      {item.key ? <p className="mt-2 text-[15px] text-muted">{item.key}</p> : null}

      <div className={`${bodyClass} mt-6 flex flex-col gap-4`}>
        {isFirstInChapter && chapter.before ? <div className="flex flex-col gap-3" dangerouslySetInnerHTML={{ __html: rewriteLinks(chapter.before) }} /> : null}
        <div className="vbody" dangerouslySetInnerHTML={{ __html: rewriteLinks(item.body) }} />
        {isLastInChapter && chapter.after ? <div className="flex flex-col gap-3" dangerouslySetInnerHTML={{ __html: rewriteLinks(chapter.after) }} /> : null}
      </div>

      <nav aria-label="이전·다음 항목" className="mt-8 grid grid-cols-2 gap-3 text-[14px]">
        {prev ? (
          <Link href={itemPath(course.slug, prev.slug)} className="rounded-2xl border border-border p-4 hover:border-[#8A8170]">
            <span className="text-[12px] text-muted">← 이전</span>
            <span className="mt-0.5 block font-bold">
              {prev.no} {short(prev.title)}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={itemPath(course.slug, next.slug)} className="rounded-2xl border border-border p-4 text-right hover:border-[#8A8170]">
            <span className="text-[12px] text-muted">다음 →</span>
            <span className="mt-0.5 block font-bold">
              {next.no} {short(next.title)}
            </span>
          </Link>
        ) : null}
      </nav>
    </LectureShell>
  );
}
