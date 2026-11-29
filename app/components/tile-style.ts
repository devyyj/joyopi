// 사이트 공통 모양(2026-11-29 개편, 콘셉트 「작업실 장부」). 홈·앱 목록·앱 소개·문서·한국어 페이지가 같이 쓴다.
// 모서리는 타일 28px · 안쪽 카드 16px(rounded-2xl) · 알약 full 세 가지만 쓴다.

/** 타일: 모서리 28px, 안쪽 여백. 화면에 들어올 때 떠오르고 마우스를 올리면 살짝 뜬다(globals.css 「모션」) */
export const tile = 'm-tile rounded-[28px] p-6 sm:p-7';

/** 알약 버튼(누르면 살짝 들어간다) */
export const pill = 'm-btn inline-flex min-h-11 items-center rounded-full px-[18px] text-[15px]';

/** 섹션 위의 작은 모노 라벨(예: `// apps · 3`). 화면 낭독기에는 함께 둔 sr-only 제목만 읽힌다 */
export const monoLabel = 'font-brand text-[12px] font-extrabold uppercase tracking-[.08em] text-muted';

/** 의견·문의 띠(노랑) */
export const bandYellow = 'bg-[#FFE8A3] text-[#1B1B1B] dark:bg-[#2A2516] dark:text-[#F5F2EA] dark:ring-1 dark:ring-white/10';

/** 노랑 띠 위의 주 버튼 */
export const bandButton = 'm-btn inline-flex min-h-12 cursor-pointer items-center rounded-full bg-[#1B1B1B] px-6 text-base text-[#F5F2EA] dark:bg-[#F5F2EA] dark:text-[#1B1B1B]';

/** 흰 카드(밝은 모드 흰색, 어두운 모드 카드색) + 경계선 대비 3:1 */
export const cardOutline = 'news-tile bg-card text-card-foreground';
