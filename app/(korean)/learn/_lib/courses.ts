// 강의 자료(/learn/<강의>/<항목>). 강의마다 내용 JSON 하나를 쓴다.
// - system-design: 아티팩트 정본에서 scripts/learn/import_system_design.py로 만든다
// - race-condition, distributed-transaction: 노션 강의 자료에서 scripts/learn/import_notion.py로 만든다
// 내용을 고칠 때는 정본(아티팩트·노션)을 먼저 고치고 스크립트를 다시 돌린다. 이 파일에서 내용을 고치지 않는다.
import systemDesign from '../_content/system-design/course.json';
import raceCondition from '../_content/race-condition/course.json';
import distributedTransaction from '../_content/distributed-transaction/course.json';

export interface LectureItem {
  /** 화면 번호(예: 2-4, 2-정리, 3-T, 1단계) */
  no: string;
  /** 주소에 쓰는 번호(예: 2-4, 2-summary, step-1) */
  slug: string;
  title: string;
  /** 제목 아래 한 줄 요약(없으면 빈 문자열) */
  key: string;
  tags: string[];
  /** 본문 HTML(정본에서 가져온 것) */
  body: string;
}

export interface LectureChapter {
  id: string;
  title: string;
  /** 목차용 짧은 제목 */
  short: string;
  lead: string;
  /** 장 첫 항목 위에 붙는 블록 */
  before: string;
  /** 장 마지막 항목 아래에 붙는 블록 */
  after: string;
  videos: LectureItem[];
}

interface CourseData {
  title: string;
  chapters: LectureChapter[];
  glossary: { title: string; lead: string; videos: Omit<LectureItem, 'slug'>[] } | null;
}

export interface Course {
  slug: string;
  title: string;
  /** 강의 소개 한두 문장 */
  summary: string;
  /** 인프런 강의 주소(아직 열리지 않았으면 강사 페이지) */
  url: string;
  /** 본문 스타일: 아티팩트 자료(lecture) 또는 노션 자료(notion) */
  style: 'lecture' | 'notion';
  /** 인프런 출시일(YYYY-MM-DD, 인프런 강의 정보의 publishedAt 날짜). 아직 출시 전이면 비운다 */
  releasedAt?: string;
  /** 인프런 강의 주소 이름(인프런 강의 목록과 이 자료를 짝짓는다. 아직 인프런에 없으면 비운다) */
  inflearnSlug?: string;
  /** 노션 강의 페이지 id(자료 안의 노션 링크를 이 강의 첫 페이지로 바꾼다) */
  notionId?: string;
  /** 강의 첫 페이지의 「이 자료를 쓰는 법」(없으면 숨김) */
  steps?: { title: string; body: string }[];
  chapters: LectureChapter[];
  glossary: CourseData['glossary'];
}

const INFLEARN = 'https://www.inflearn.com';

const make = (
  slug: string,
  data: unknown,
  meta: Omit<Course, 'slug' | 'title' | 'chapters' | 'glossary'>,
): Course => {
  const d = data as CourseData;
  return { slug, title: d.title, chapters: d.chapters, glossary: d.glossary ?? null, ...meta };
};

/** 사이트에 올린 강의 자료(강의 페이지에 이 순서로 나온다) */
export const courses: Course[] = [
  make('system-design', systemDesign, {
    summary: '읽기 과부하, 쓰기 경합, 순간 몰림, 외부 의존성 장애. 네 사례를 같은 6단계로 설계하고, 버틴다는 것을 부하 테스트 숫자로 확인합니다.',
    // 강의가 열리기 전이라 강사 페이지로 보낸다(열리면 강의 주소로 바꾼다)
    url: `${INFLEARN}/users/1167019/@joyopi`,
    style: 'lecture',
    steps: [
      { title: '영상마다 핵심 한 줄부터', body: '맨 위 한 줄과 요점으로 내용을 잡는다' },
      { title: '요청문은 AI 에이전트에게', body: '설치·환경 구성·실행은 AI가, 설계 판단은 내가' },
      { title: '「확인할 결과」와 비교', body: '숫자가 다르면 1-2의 순서로 병목을 찾는다' },
    ],
  }),
  make('distributed-transaction', distributedTransaction, {
    summary: '모놀리식에서 MSA로 나눈 주문 시스템에 보상 트랜잭션, TCC, Saga, Outbox, 멱등성, 회복력을 단계별로 직접 구현합니다.',
    url: `${INFLEARN}/course/distributed-transact-1`,
    inflearnSlug: 'distributed-transact-1',
    releasedAt: '2026-08-09',
    notionId: '2c853011e66a80718194cb846913c7e0',
    style: 'notion',
  }),
  make('race-condition', raceCondition, {
    summary: 'Lost Update를 공유 변수 → DB → 분산 환경에서 직접 재현하고, 락으로 해결합니다.',
    url: `${INFLEARN}/course/${encodeURIComponent('가장-쉬운-동시성-문제-race-co')}`,
    inflearnSlug: '가장-쉬운-동시성-문제-race-co',
    releasedAt: '2025-11-16',
    notionId: '19b53011e66a802c8de6eadf59a27f5c',
    style: 'notion',
  }),
];

export const LEARN_BASE = '/learn';
export const coursePath = (course: string) => `${LEARN_BASE}/${course}`;
export const itemPath = (course: string, slug: string) => `${LEARN_BASE}/${course}/${slug}`;

export const findCourse = (slug: string) => courses.find((c) => c.slug === slug) ?? null;

/** 영상(정리·과제 제외) 수와 과제 수: system-design 번호(2-4, 3-task) 기준. 노션 자료는 항목 수 */
export const countItems = (course: Course) => {
  const all = course.chapters.flatMap((c) => c.videos);
  if (course.style !== 'lecture') return { items: all.length, tasks: 0 };
  return { items: all.filter((v) => /^\d+-\d+$/.test(v.slug)).length, tasks: all.filter((v) => v.slug.endsWith('-task')).length };
};

/** 모든 항목 [강의, 항목] (정적 생성·사이트맵용) */
export const allItems = courses.flatMap((course) => course.chapters.flatMap((ch) => ch.videos.map((v) => ({ course: course.slug, item: v.slug }))));

/** 노션 페이지 id → 사이트 주소. 자료 안의 노션 링크를 사이트 주소로 바꾸는 데 쓴다(scripts/learn/import_notion.py가 notionIds를 넣는다) */
// 노션 「인프런 조요피 강의 자료」 첫 페이지는 강의 메뉴로
const notionMap = new Map<string, string>([['1ca53011e66a80a1a324eebbd4685c35', LEARN_BASE]]);
for (const course of courses) {
  if (course.notionId) notionMap.set(course.notionId, coursePath(course.slug));
  for (const ch of course.chapters) {
    for (const v of ch.videos as (LectureItem & { notionId?: string })[]) {
      if (v.notionId) notionMap.set(v.notionId.replace(/-/g, ''), itemPath(course.slug, v.slug));
    }
  }
}

/** 본문 HTML 안의 노션 페이지 링크를 사이트 주소로 바꾼다(사이트에 없는 페이지는 그대로 둔다) */
export const rewriteLinks = (html: string) =>
  html.replace(
    /href="https:\/\/(?:app\.notion\.com|www\.notion\.so|notion\.so)\/(?:p\/)?(?:[^"]*?-)?([0-9a-f]{32})[^"]*"(\s+target="_blank")?(\s+rel="noopener(?: noreferrer)?")?/g,
    (m, id: string) => {
      const path = notionMap.get(id);
      return path ? `href="${path}"` : m;
    },
  );

/** 강의 안에서 항목과 앞뒤 항목을 찾는다 */
export function findItem(course: Course, slug: string) {
  const flat = course.chapters.flatMap((chapter) => chapter.videos.map((item) => ({ chapter, item })));
  const i = flat.findIndex((f) => f.item.slug === slug);
  if (i < 0) return null;
  const { chapter, item } = flat[i];
  const inChapter = chapter.videos.indexOf(item);
  return {
    chapter,
    item,
    prev: flat[i - 1]?.item ?? null,
    next: flat[i + 1]?.item ?? null,
    isFirstInChapter: inChapter === 0,
    isLastInChapter: inChapter === chapter.videos.length - 1,
  };
}

/** 출시일 표시: 2026-08-09 → 2026.08.09 */
export const releaseLabel = (date: string) => date.replaceAll('-', '.');
