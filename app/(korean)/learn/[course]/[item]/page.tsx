import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { monoLabel } from '@/app/components/tile-style';
import LectureShell from '../../_components/lecture-shell';
import SectionFoldButtons from '../../_components/section-fold';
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

// 본문 최상위 소제목(h4)과 실습 상자 제목(div.lab > h5)에 id를 달고 목차를 만든다.
// 카드 안 소제목처럼 다른 상자 안쪽에 있는 제목은 뺀다
function withToc(html: string) {
  const toc: { id: string; text: string }[] = [];
  let depth = 0;
  let last = 0;
  const re = /(<div class="lab[^"]*">)<h5>([\s\S]*?)<\/h5>|<h4>([\s\S]*?)<\/h4>/g;
  const out = html.replace(re, (m, lab: string | undefined, h5: string | undefined, h4: string | undefined, at: number) => {
    const seg = html.slice(last, at);
    depth += (seg.match(/<div[\s>]/g) || []).length - (seg.match(/<\/div>/g) || []).length;
    last = at;
    if (depth > 0) return m;
    const id = `sec-${toc.length + 1}`;
    const inner = (lab ? h5 : h4) ?? '';
    toc.push({ id, text: inner.replace(/<[^>]+>/g, '').trim() });
    const attrs = `id="${id}" style="scroll-margin-top:96px"`;
    if (lab) {
      // 실습 상자 여는 div는 다음 구간 계산에 넣는다
      last = at + lab.length;
      depth += 1;
      return `${lab}<h5 ${attrs}>${inner}</h5>`;
    }
    return `<h4 ${attrs}>${inner}</h4>`;
  });
  return { html: foldSections(out), toc };
}

// 최상위 소제목(h4)마다 그 아래 내용을 <details>로 감싸 제목을 눌러 접고 펼 수 있게 한다.
// 처음에는 첫 소제목만 펼치고 나머지는 접어 둔다
function foldSections(html: string) {
  const parts = html.split(/(?=<h4 id="sec-)/);
  let n = 0;
  return parts
    .map((part, i) => {
      if (i === 0 && !part.startsWith('<h4 id="sec-')) return part;
      const end = part.indexOf('</h4>') + 5;
      return `<details${n++ === 0 ? ' open' : ''} class="sec"><summary>${part.slice(0, end)}</summary><div class="sec-body">${part.slice(end)}</div></details>`;
    })
    .join('');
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
  // 장 앞 「지난 질문」은 첫 소제목 안 맨 위에, 장 끝 마무리(결과표·점검·다음 질문)는 「마무리」 소제목으로 넣는다.
  // 그래서 소제목 밖에 놓이는 본문이 없다
  const before = isFirstInChapter && chapter.before ? chapter.before : '';
  const after = isLastInChapter && chapter.after ? chapter.after : '';
  const lectureHtml = () => {
    let html = item.body;
    if (before) html = html.replace(/<h4>[\s\S]*?<\/h4>/, (h) => `${h}\n${before}`);
    if (after) html += `\n<h4>마무리</h4>\n${after}`;
    return html;
  };
  const merged = course.style === 'lecture';
  const { html: body, toc } = merged ? withToc(lectureHtml()) : { html: item.body, toc: [] };

  return (
    <LectureShell course={course} current={item.slug} where={where}>
      <p className={monoLabel}>{label}</p>
      <h1 className="mt-1.5 text-balance text-[26px] font-extrabold leading-snug sm:text-[30px]">{item.title}</h1>
      {toc.length > 0 ? (
        <nav aria-label="목차" className="mt-5 rounded-2xl border border-border px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-bold text-muted">목차</p>
            <SectionFoldButtons />
          </div>
          <ol className="mt-2 flex flex-col gap-1.5 text-[15px]">
            {toc.map((t) => (
              <li key={t.id} className="flex gap-2">
                <span aria-hidden="true" className="text-muted">·</span>
                <a href={`#${t.id}`} className="hover:text-[#B8440A] hover:underline dark:hover:text-[#FF8A3D]">
                  {t.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      <div className={`${bodyClass} mt-6 flex flex-col gap-4`}>
        {!merged && isFirstInChapter && chapter.before ? <div className="flex flex-col gap-3" dangerouslySetInnerHTML={{ __html: rewriteLinks(chapter.before) }} /> : null}
        <div className="vbody" dangerouslySetInnerHTML={{ __html: rewriteLinks(body) }} />
        {!merged && isLastInChapter && chapter.after ? <div className="flex flex-col gap-3" dangerouslySetInnerHTML={{ __html: rewriteLinks(chapter.after) }} /> : null}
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
