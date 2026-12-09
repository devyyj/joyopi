import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import ThemeToggle from './theme-toggle';
import { THEME_STORAGE_KEY, readStoredTheme, themeInitScript } from './theme';

const labels = { darkMode: '다크 모드' };

describe('ThemeToggle (라이트·다크 전환)', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.removeAttribute('style');
  });

  it('저장값이 없으면 라이트로 시작한다', () => {
    render(<ThemeToggle labels={labels} />);
    expect(screen.getByRole('button', { name: '다크 모드' })).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(readStoredTheme()).toBe('light');
  });

  it('누르면 다크로 바뀌고 선택을 저장하며, 다시 누르면 라이트로 돌아온다', () => {
    render(<ThemeToggle labels={labels} />);
    const button = screen.getByRole('button', { name: '다크 모드' });

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('다크를 저장해 두었으면 다크 상태로 맞춘다', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    render(<ThemeToggle labels={labels} />);
    expect(screen.getByRole('button', { name: '다크 모드' })).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('첫 화면 스크립트는 다크를 저장한 경우에만 dark 클래스를 붙인다', () => {
    new Function(themeInitScript)();
    expect(document.documentElement).not.toHaveClass('dark');

    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    new Function(themeInitScript)();
    expect(document.documentElement).toHaveClass('dark');
  });
});
