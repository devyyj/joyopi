import { describe, it, expect } from 'vitest';
import { getAppNews, getHomeNews } from './home-news';
import { getNews } from '@/app/(korean)/news/_lib/news';

// 홈 「새 소식」은 제목만으로는 읽을 이유가 없어(버전 번호뿐), 바뀐 점 한 줄을 함께 보여 준다(2026-11-30 홈 개편 2단계)
describe('getHomeNews: 바뀐 점 한 줄(summary)', () => {
  it('앱 글은 그 언어 본문의 첫 줄', () => {
    for (const lang of ['ko', 'ja', 'en'] as const) {
      const items = getHomeNews(lang, 20).filter((n) => n.key !== undefined && !n.key.startsWith('site-'));
      expect(items.length).toBeGreaterThan(0);
      for (const n of items) {
        const [slug, ...rest] = n.key.split('-');
        const id = rest.join('-');
        const source = getAppNews(slug, lang).find((a) => a.id === id);
        expect(n.summary).toBe(source?.lines[0] ?? '');
      }
    }
  });

  it('사이트 소식은 본문의 첫 문장', () => {
    const site = getHomeNews('ko', 50).filter((n) => n.key.startsWith('site-'));
    expect(site.length).toBeGreaterThan(0);
    const first = getNews()[0];
    const item = site.find((n) => n.title === first.title);
    expect(item?.summary).toBe('제가 만드는 앱의 소개, 지원, 개인정보 처리방침을 한곳에서 볼 수 있게 했습니다.');
  });
});
