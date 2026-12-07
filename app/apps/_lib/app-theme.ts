// 앱마다의 타일 색. 홈·앱 목록·앱 소개·문서·지원·소식·정책이 모두 같은 색을 쓴다(앱 아이콘과 어울리게 고름).

export interface AppTheme {
  /** 타일 배경 */
  tile: string;
  /** 타일 위 글자 */
  text: string;
  /** 보조 글자(이름 옆 다른 나라 이름·설명) */
  sub: string;
  /** 배지·작은 알약 배경 */
  chip: string;
  /** 주 버튼 */
  button: string;
  /** 테두리 버튼 */
  outline: string;
  /** 소식 등 흰 카드 안에서 쓰는 옅은 앱 색 */
  soft: string;
}

// 어두운 모드에서는 같은 색상(hue)의 어두운 타일(명도 22~26%)과 밝은 글자로 바꾼다(2026-11-29 개편).
// 흰 바탕이 필요한 곳(칩·문서 줄)은 chip을 쓴다. 페이지에서 bg-white를 직접 쓰지 않는다.
const THEMES: Record<string, AppTheme> = {
  rockgazing: {
    tile: 'bg-[#2C3550] dark:bg-[#262E45]',
    text: 'text-[#F5F2EA]',
    sub: 'text-[#DDD6C8]',
    chip: 'bg-white/15',
    button: 'bg-[#F5F2EA] text-[#1B1B1B]',
    outline: 'border-2 border-white/40 text-[#F5F2EA]',
    soft: 'bg-[#DDE2F0]',
  },
  ssamkejul: {
    tile: 'bg-[#FFE3CF] dark:bg-[#3A2A20]',
    text: 'text-[#1B1B1B] dark:text-[#F5F2EA]',
    sub: 'text-[#5E4A3C] dark:text-[#D9C6B6]',
    chip: 'bg-white text-[#1B1B1B] dark:bg-white/12 dark:text-[#F5F2EA]',
    button: 'bg-[#1B1B1B] text-[#F5F2EA] dark:bg-[#F5F2EA] dark:text-[#1B1B1B]',
    outline: 'border-2 border-[#1B1B1B] text-[#1B1B1B] dark:border-[#F5F2EA]/70 dark:text-[#F5F2EA]',
    soft: 'bg-[#FFE3CF]',
  },
  agirok: {
    tile: 'bg-[#E3EEF8] dark:bg-[#1F2A36]',
    text: 'text-[#1B1B1B] dark:text-[#F5F2EA]',
    sub: 'text-[#44505C] dark:text-[#B9C6D3]',
    chip: 'bg-white text-[#1B1B1B] dark:bg-white/12 dark:text-[#F5F2EA]',
    button: 'bg-[#1B1B1B] text-[#F5F2EA] dark:bg-[#F5F2EA] dark:text-[#1B1B1B]',
    outline: 'border-2 border-[#1B1B1B] text-[#1B1B1B] dark:border-[#F5F2EA]/70 dark:text-[#F5F2EA]',
    soft: 'bg-[#E3EEF8]',
  },
  likeloop: {
    tile: 'bg-[#EEE6FA] dark:bg-[#2B2438]',
    text: 'text-[#1B1B1B] dark:text-[#F5F2EA]',
    sub: 'text-[#4E4560] dark:text-[#C8BEDA]',
    chip: 'bg-white text-[#1B1B1B] dark:bg-white/12 dark:text-[#F5F2EA]',
    button: 'bg-[#1B1B1B] text-[#F5F2EA] dark:bg-[#F5F2EA] dark:text-[#1B1B1B]',
    outline: 'border-2 border-[#1B1B1B] text-[#1B1B1B] dark:border-[#F5F2EA]/70 dark:text-[#F5F2EA]',
    soft: 'bg-[#EEE6FA]',
  },
  mudang: {
    tile: 'bg-[#FBE7B0] dark:bg-[#3A2E1A]',
    text: 'text-[#1B1B1B] dark:text-[#F5F2EA]',
    sub: 'text-[#5C4A2A] dark:text-[#DCCBA6]',
    chip: 'bg-white text-[#1B1B1B] dark:bg-white/12 dark:text-[#F5F2EA]',
    button: 'bg-[#1B1B1B] text-[#F5F2EA] dark:bg-[#F5F2EA] dark:text-[#1B1B1B]',
    outline: 'border-2 border-[#1B1B1B] text-[#1B1B1B] dark:border-[#F5F2EA]/70 dark:text-[#F5F2EA]',
    soft: 'bg-[#FBE7B0]',
  },
};

export const appTheme = (slug: string): AppTheme => THEMES[slug] ?? THEMES.agirok;
