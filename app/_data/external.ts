// 홈에 보여 주는 바깥 데이터(유튜브 최근 영상, 인프런 강의·숫자)를 캐시해 읽는다.
// 유튜브는 1시간, 인프런은 하루에 한 번 새로 읽는다. 읽다가 실패하면 그 회차는 캐시하지 않고,
// 이 서버가 마지막으로 성공한 값을 돌려준다(빈 칸이 ISR로 1시간 캐시되지 않게, 2026-11-29 홈 개편).
// 성공한 적이 없으면 null이고, 홈은 그 칸을 기본 모양(채널 버튼만, 숫자 없이 기본 강의 목록)으로 보여 준다.
import { unstable_cache } from 'next/cache';
import { loadYoutubeHighlights, type YoutubeHighlights } from '@/utils/youtube/feed';
import { loadInflearnProfile, type InflearnLang, type InflearnProfile } from '@/utils/inflearn/profile';

export const YOUTUBE_REVALIDATE = 60 * 60;
export const INFLEARN_REVALIDATE = 60 * 60 * 24;

const cachedYoutube = unstable_cache(() => loadYoutubeHighlights(), ['youtube-highlights'], {
  revalidate: YOUTUBE_REVALIDATE,
});
// 언어마다 따로 캐시한다(인자가 캐시 키에 들어간다)
const cachedInflearn = unstable_cache((lang: InflearnLang) => loadInflearnProfile(lang), ['inflearn-profile'], {
  revalidate: INFLEARN_REVALIDATE,
});

// 마지막으로 성공한 값(서버 인스턴스마다). 인프런은 언어마다 따로 둔다
let lastYoutube: YoutubeHighlights | null = null;
const lastInflearn = new Map<InflearnLang, InflearnProfile>();

export async function getYoutubeHighlights(): Promise<YoutubeHighlights | null> {
  try {
    lastYoutube = await cachedYoutube();
    return lastYoutube;
  } catch (e) {
    console.error('[home] 유튜브 피드를 읽지 못했습니다', e);
    return lastYoutube;
  }
}

export async function getInflearnProfile(lang: InflearnLang): Promise<InflearnProfile | null> {
  try {
    const profile = await cachedInflearn(lang);
    lastInflearn.set(lang, profile);
    return profile;
  } catch (e) {
    console.error('[home] 인프런 강의 정보를 읽지 못했습니다', e);
    return lastInflearn.get(lang) ?? null;
  }
}
