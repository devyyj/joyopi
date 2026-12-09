// 화면 테마(라이트·다크). 기본은 라이트이고, 사용자가 헤더 버튼으로 고른 값만 localStorage에 저장한다.
// OS 설정(prefers-color-scheme)은 따르지 않는다(2026-12-09 사용자 결정: 직접 설정, 기본 라이트).
// 다크는 <html class="dark">로 켠다(globals.css의 dark 변형과 :root.dark 색).

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'joyopi-theme';
export const THEME_COLORS: Record<Theme, string> = { light: '#F5F2EA', dark: '#161513' };

/** 저장된 선택을 읽는다. 저장값이 없거나 읽을 수 없으면 라이트. */
export const readStoredTheme = (): Theme => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

/** 화면에 테마를 적용한다(html 클래스·브라우저 막대 색). */
export const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', THEME_COLORS[theme]));
};

/** 테마를 적용하고 저장한다. */
export const setTheme = (theme: Theme) => {
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 저장할 수 없는 환경(사생활 보호 모드 등)에서는 이번 화면에만 적용한다
  }
};

/**
 * 첫 화면을 그리기 전에 <head>에서 실행하는 스크립트. 다크를 고른 사람이 라이트 화면을 잠깐 보는 깜빡임을 막는다.
 * 페이지는 정적으로 만들어지므로(쿠키를 읽지 않는다) 저장값은 브라우저에서만 읽는다.
 */
export const themeInitScript = `try{if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==='dark'){var d=document.documentElement;d.classList.add('dark');d.style.colorScheme='dark';}}catch(e){}`;
