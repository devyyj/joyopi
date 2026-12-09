import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import SiteNavBase from './site-nav';
import { getNavItems } from './site-links';
import { getDictionary } from '@/app/_i18n/dictionary';

const mockPathname = vi.fn(() => '/');
vi.mock('next/navigation', () => ({ usePathname: () => mockPathname() }));

const SiteNav = () => <SiteNavBase items={getNavItems('ko')} labels={getDictionary('ko').nav} />;

describe('SiteNav (대표 메뉴)', () => {
  beforeEach(() => {
    mockPathname.mockReturnValue('/');
  });

  it('대표 메뉴를 앱·영상·강의·소식·소개 순서로 보여 준다 (2026-12-09: 영상은 홈 유튜브 칸, 강의는 /learn 으로 나눔. 지원은 앱 카드·푸터로)', () => {
    render(<SiteNav />);
    const nav = screen.getByRole('navigation', { name: '주 메뉴' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual(['앱', '영상', '강의', '소식', '소개']);
    // 모두 사이트 안이라 새 창으로 열지 않는다
    expect(links.map((a) => a.getAttribute('target'))).toEqual([null, null, null, null, null]);
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/ko/apps', '/ko#youtube', '/learn', '/news', '/about']);
  });

  it('에코는 메뉴에 없다 (주소를 아는 사람만 들어간다)', () => {
    const { container } = render(<SiteNav />);
    fireEvent.click(screen.getByRole('button', { name: '메뉴 열기' }));
    expect(container.innerHTML).not.toContain('/echo');
    expect(container.textContent).not.toMatch(/에코|메아리|연구소/);
  });

  it('지금 있는 메뉴에 aria-current 를 붙인다 (하위 경로 포함)', () => {
    mockPathname.mockReturnValue('/ko/apps/rockgazing/privacy');
    render(<SiteNav />);
    const nav = screen.getByRole('navigation', { name: '주 메뉴' });
    expect(within(nav).getByRole('link', { name: '앱' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: '소식' })).not.toHaveAttribute('aria-current');
  });

  it('모바일 메뉴 버튼으로 펼치고, 메뉴를 고르면 닫힌다', () => {
    render(<SiteNav />);
    expect(screen.queryByRole('navigation', { name: '모바일 메뉴' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '메뉴 열기' }));
    const mobile = screen.getByRole('navigation', { name: '모바일 메뉴' });
    expect(within(mobile).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(['/ko/apps', '/ko#youtube', '/learn', '/news', '/about']);
    expect(screen.getByRole('button', { name: '메뉴 닫기' })).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(within(mobile).getByRole('link', { name: '소식' }));
    expect(screen.queryByRole('navigation', { name: '모바일 메뉴' })).not.toBeInTheDocument();
  });

  it('고정 색 대신 브랜드 색 변수를 쓴다 (다크 모드 대응)', () => {
    const { container } = render(<SiteNav />);
    fireEvent.click(screen.getByRole('button', { name: '메뉴 열기' }));
    expect(container.innerHTML).not.toMatch(/bg-white|neutral-|#8B0000|indigo-|cyan-/);
  });

  it('일본어 메뉴는 그 언어 이름, 앱은 그 언어 주소, 한국어 전용 페이지 링크는 유지(hreflang="ko")', () => {
    render(<SiteNavBase items={getNavItems('ja')} labels={getDictionary('ja').nav} />);
    const nav = screen.getByRole('navigation', { name: 'メインメニュー' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual([
      'アプリ',
      '動画',
      '講座',
      'お知らせ',
      'JOYOPIについて',
    ]);
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/ja/apps', '/ja#youtube', '/learn', '/news', '/about']);
    expect(links[2]).toHaveAttribute('hreflang', 'ko');
    expect(links[3]).toHaveAttribute('hreflang', 'ko');
    expect(links[4]).toHaveAttribute('hreflang', 'ko');
    expect(screen.getByRole('button', { name: 'メニューを開く' })).toBeInTheDocument();
  });
});
