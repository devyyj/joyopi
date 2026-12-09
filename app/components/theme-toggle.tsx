'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, readStoredTheme, setTheme, type Theme } from './theme';

/**
 * 헤더의 라이트·다크 전환 버튼. 아이콘은 CSS(dark 변형)로 바꿔, 서버 HTML과 첫 화면이 어긋나지 않게 한다.
 * 상태(aria-pressed)는 마운트 뒤 저장값을 읽어 맞춘다(서버·첫 렌더는 라이트로 같게 시작).
 */
export default function ThemeToggle({ labels }: { labels: { darkMode: string } }) {
  const [theme, setThemeState] = useState<Theme>('light');

  useEffect(() => {
    const stored = readStoredTheme();
    applyTheme(stored);
    // 마운트 뒤 저장값으로 맞추는 동기화(브라우저 전용 값, AGENTS.md 6.6)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setThemeState(stored);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setThemeState(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={labels.darkMode}
      aria-pressed={theme === 'dark'}
      className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground hover:bg-secondary"
    >
      <Moon aria-hidden="true" className="h-[18px] w-[18px] dark:hidden" />
      <Sun aria-hidden="true" className="hidden h-[18px] w-[18px] dark:block" />
    </button>
  );
}
