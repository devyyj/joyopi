import { readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import robots from './robots';
import sitemap, { KOREAN_PATHS, LECTURE_ITEM_PATHS, LOCALIZED_PATHS } from './sitemap';

/** dir 아래 page.tsx가 있는 폴더를 `/a/b` 경로로 돌려준다 */
const pagePaths = (dir: string): string[] => {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name === 'page.tsx') {
        const rel = relative(dir, d).split(sep).filter(Boolean).join('/');
        out.push(rel ? `/${rel}` : '/');
      }
    }
  };
  walk(dir);
  return out.sort();
};

describe('sitemap', () => {
  it('app/[lang] 아래 모든 페이지가 LOCALIZED_PATHS에 있다(새 페이지를 빠뜨리지 않게)', () => {
    expect([...LOCALIZED_PATHS].sort()).toEqual(pagePaths(join(__dirname, '[lang]')));
  });

  it('한국어 전용 페이지는 메아리(noindex)를 빼고 모두 있다', () => {
    const korean = pagePaths(join(__dirname, '(korean)')).filter((p) => !p.startsWith('/echo') && !p.includes('['));
    expect([...KOREAN_PATHS].sort()).toEqual(korean);
  });

  it('언어별 페이지는 세 언어 주소와 hreflang(x-default는 한국어)을 갖고, 예전 주소는 넣지 않는다', () => {
    const entries = sitemap();
    expect(entries).toHaveLength(LOCALIZED_PATHS.length * 3 + KOREAN_PATHS.length + LECTURE_ITEM_PATHS.length);
    const en = entries.find((e) => e.url === 'https://joyopi.com/en/apps/rockgazing');
    expect(en?.alternates?.languages).toEqual({
      ko: 'https://joyopi.com/ko/apps/rockgazing',
      ja: 'https://joyopi.com/ja/apps/rockgazing',
      en: 'https://joyopi.com/en/apps/rockgazing',
      'x-default': 'https://joyopi.com/ko/apps/rockgazing',
    });
    expect(entries.some((e) => e.url === 'https://joyopi.com/ko')).toBe(true);
    expect(entries.some((e) => e.url === 'https://joyopi.com/apps/rockgazing')).toBe(false);
  });

  it('robots.txt는 모두 허용하고 사이트맵을 알린다', () => {
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/', disallow: '/api/' },
      sitemap: 'https://joyopi.com/sitemap.xml',
    });
  });
});
