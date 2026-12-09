import Link from 'next/link';
import { coursePath, itemPath, type Course } from '../_lib/courses';

/** 강의 자료 목차: 장 목록, 지금 장만 펼친다(장이 하나뿐이면 늘 펼친다). current는 지금 항목의 주소 번호(용어 사전이면 'glossary') */
export default function LectureToc({ course, current }: { course: Course; current: string }) {
  const single = course.chapters.length === 1;
  return (
    <nav aria-label="강의 자료 목차" className="text-[14px]">
      <ol className="flex flex-col gap-0.5">
        {course.chapters.map((ch) => {
          const open = single || ch.videos.some((v) => v.slug === current);
          return (
            <li key={ch.id}>
              {single ? null : (
                <Link
                  href={itemPath(course.slug, ch.videos[0].slug)}
                  className={`block rounded-xl px-2.5 py-2 hover:bg-secondary ${open ? 'font-bold' : ''}`}
                >
                  {ch.short}
                </Link>
              )}
              {open ? (
                <ol className={single ? 'flex flex-col' : 'mb-1.5 ml-2.5 mt-0.5 flex flex-col border-l-2 border-secondary pl-2 text-[13px]'}>
                  {ch.videos.map((v) => {
                    const here = v.slug === current;
                    return (
                      <li key={v.slug}>
                        <Link
                          href={itemPath(course.slug, v.slug)}
                          aria-current={here ? 'page' : undefined}
                          className={`block rounded-[10px] px-2 py-1.5 ${here ? 'bg-[#FBE3D4] font-bold text-[#1B1B1B] dark:bg-[#3A2A20] dark:text-[#F5F2EA]' : 'text-muted hover:text-foreground'}`}
                        >
                          {v.no ? <span className="font-brand tabular-nums">{v.no} </span> : null}
                          {course.style === 'lecture' ? v.title.split(':')[0] : v.title}
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              ) : null}
            </li>
          );
        })}
        {course.glossary ? (
          <li>
            <Link
              href={`${coursePath(course.slug)}/glossary`}
              aria-current={current === 'glossary' ? 'page' : undefined}
              className={`block rounded-xl px-2.5 py-2 hover:bg-secondary ${current === 'glossary' ? 'font-bold' : 'text-muted'}`}
            >
              용어 사전
            </Link>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}
