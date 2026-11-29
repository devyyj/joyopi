import { beforeEach, describe, expect, it, vi } from 'vitest';

// unstable_cache는 캐시 없이 함수를 그대로 부르게 바꾼다(실패·성공을 회차마다 조절하려고)
vi.mock('next/cache', () => ({ unstable_cache: (fn: (...a: unknown[]) => unknown) => fn }));

const loadYoutubeHighlights = vi.fn();
const loadInflearnProfile = vi.fn();
vi.mock('@/utils/youtube/feed', () => ({ loadYoutubeHighlights: () => loadYoutubeHighlights() }));
vi.mock('@/utils/inflearn/profile', () => ({ loadInflearnProfile: (lang: string) => loadInflearnProfile(lang) }));

const youtube = { latest: { id: 'v1' }, shorts: [] };
const inflearnKo = { stats: { students: 197 }, courses: [{ slug: 'a' }] };

describe('홈 바깥 데이터: 실패하면 마지막으로 성공한 값을 쓴다', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    loadYoutubeHighlights.mockReset();
    loadInflearnProfile.mockReset();
  });

  it('유튜브: 처음부터 실패하면 null', async () => {
    const { getYoutubeHighlights } = await import('./external');
    loadYoutubeHighlights.mockRejectedValueOnce(new Error('down'));
    expect(await getYoutubeHighlights()).toBeNull();
  });

  it('유튜브: 성공한 뒤 실패하면 그 성공값을 돌려준다', async () => {
    const { getYoutubeHighlights } = await import('./external');
    loadYoutubeHighlights.mockResolvedValueOnce(youtube).mockRejectedValueOnce(new Error('down'));
    expect(await getYoutubeHighlights()).toBe(youtube);
    expect(await getYoutubeHighlights()).toBe(youtube);
  });

  it('유튜브: 새 값이 오면 새 값으로 바꾼다', async () => {
    const { getYoutubeHighlights } = await import('./external');
    const newer = { latest: { id: 'v2' }, shorts: [] };
    loadYoutubeHighlights.mockResolvedValueOnce(youtube).mockResolvedValueOnce(newer).mockRejectedValueOnce(new Error('down'));
    await getYoutubeHighlights();
    expect(await getYoutubeHighlights()).toBe(newer);
    expect(await getYoutubeHighlights()).toBe(newer);
  });

  it('인프런: 언어마다 따로 기억한다(다른 언어 값으로 대신하지 않는다)', async () => {
    const { getInflearnProfile } = await import('./external');
    loadInflearnProfile.mockResolvedValueOnce(inflearnKo).mockRejectedValueOnce(new Error('down')).mockRejectedValueOnce(new Error('down'));
    expect(await getInflearnProfile('ko')).toBe(inflearnKo);
    expect(await getInflearnProfile('ko')).toBe(inflearnKo);
    expect(await getInflearnProfile('ja')).toBeNull();
  });
});
