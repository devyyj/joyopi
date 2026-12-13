import type { ReactElement } from 'react';
import { render, screen, within } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import type { Metadata } from 'next';
import type { Lang } from '@/app/_i18n/config';
import type { LangParams } from '@/app/_i18n/page';
import LangRootLayout, { generateStaticParams, dynamicParams } from './layout';
import Home, { generateMetadata as homeMeta } from './page';
import AppsIndex, { generateMetadata as appsMeta } from './apps/page';
import RockgazingPage, { generateMetadata as rockgazingMeta } from './apps/rockgazing/page';
import AgirokPage, { generateMetadata as agirokMeta } from './apps/agirok/page';
import MudangPage, { generateMetadata as mudangMeta } from './apps/mudang/page';
import RockgazingPrivacy, { generateMetadata as rockgazingPrivacyMeta } from './apps/rockgazing/privacy/page';
import RockgazingSupport, { generateMetadata as rockgazingSupportMeta } from './apps/rockgazing/support/page';
import AgirokPrivacy, { generateMetadata as agirokPrivacyMeta } from './apps/agirok/privacy/page';
import AgirokSupport, { generateMetadata as agirokSupportMeta } from './apps/agirok/support/page';
import AgirokDeleteAccount, { generateMetadata as agirokDeleteMeta } from './apps/agirok/delete-account/page';
import AgirokTerms, { generateMetadata as agirokTermsMeta } from './apps/agirok/terms/page';
import AboutPage, { metadata as aboutMeta } from '@/app/(korean)/about/page';
import NewsPage, { metadata as newsMeta } from '@/app/(korean)/news/page';
import SupportPage, { metadata as supportMeta } from '@/app/(korean)/support/page';
import PoliciesPage, { metadata as policiesMeta } from '@/app/(korean)/policies/page';
import EchoLayout, { metadata as echoMeta } from '@/app/(korean)/echo/layout';
import KoreanRootLayout from '@/app/(korean)/layout';

// 루트 레이아웃이 쓰는 next/font는 Next 빌드 밖(vitest)에서 돌지 않아 가짜로 둔다
vi.mock('next/font/google', () => {
  const font = () => ({ variable: 'font-x' });
  return { Geist: font, Geist_Mono: font, Jua: font, M_PLUS_Rounded_1c: font, JetBrains_Mono: font };
});

// 홈의 바깥 데이터(유튜브·인프런)는 네트워크·Next 캐시 없이 가짜 값으로
const external = vi.hoisted(() => ({
  youtube: {
    latest: { id: 'video01aaaa', title: '동시성 문제 기본 개념 8분 컷!', published: '2026-11-15', url: 'https://www.youtube.com/watch?v=video01aaaa', thumbnail: 'https://i.ytimg.com/vi/video01aaaa/hqdefault.jpg' },
    shorts: [{ id: 'short01aaaa', title: '동시성 문제 해결 방법 - 분산 환경', published: '2026-11-15', url: 'https://www.youtube.com/shorts/short01aaaa', thumbnail: 'https://i.ytimg.com/vi/short01aaaa/hqdefault.jpg' }],
  } as unknown,
  inflearn: {
    stats: { students: 195, reviews: 22, rating: '5.0' },
    courses: [{ slug: 'distributed-transact-1', title: '코드로 끝내는 분산 트랜잭션 (feat. AI Agent)', level: 'ADVANCED', url: 'https://www.inflearn.com/ko/course/distributed-transact-1' }],
  } as unknown,
}));
vi.mock('@/app/_data/external', () => ({
  getYoutubeHighlights: async () => external.youtube,
  getInflearnProfile: async () => external.inflearn,
}));

const params = (lang: string): LangParams => ({ params: Promise.resolve({ lang }) });
type AsyncPage = (props: LangParams) => Promise<ReactElement>;
const renderPage = async (Page: AsyncPage, lang: Lang) => render(await Page(params(lang)));
const meta = (fn: (props: LangParams) => Promise<Metadata>, lang: Lang) => fn(params(lang));

const hrefs = () => screen.getAllByRole('link').map((a) => a.getAttribute('href'));
// 메일 링크는 메일 앱이 열리므로 새 창 표시가 붙는다(business/apps/common.md 9장)
const hasMailLink = () =>
  screen.getAllByRole('link', { name: /^hello@joyopi\.com[（(].+[)）]$/ }).every((a) => a.getAttribute('href') === 'mailto:hello@joyopi.com');

describe('언어별 루트 레이아웃', () => {
  it('ko·ja·en 세 언어만 미리 만들고 그 밖의 언어는 404', () => {
    expect(generateStaticParams()).toEqual([{ lang: 'ko' }, { lang: 'ja' }, { lang: 'en' }]);
    expect(dynamicParams).toBe(false);
  });

  it.each(['ko', 'ja', 'en'] as const)('<html lang>이 주소의 언어(%s)를 따른다', async (lang) => {
    const html = await LangRootLayout({ children: null, ...params(lang) });
    expect(html.type).toBe('html');
    expect(html.props.lang).toBe(lang);
  });

  it('한국어 전용 페이지(소개·소식·메아리 등)의 루트 레이아웃은 lang="ko"', () => {
    const html = KoreanRootLayout({ children: null });
    expect(html.props.lang).toBe('ko');
  });
});

describe('hreflang 대체 주소', () => {
  const cases: [string, (props: LangParams) => Promise<Metadata>][] = [
    ['/', homeMeta],
    ['/apps', appsMeta],
    ['/apps/rockgazing', rockgazingMeta],
    ['/apps/rockgazing/privacy', rockgazingPrivacyMeta],
    ['/apps/rockgazing/support', rockgazingSupportMeta],
    ['/apps/agirok', agirokMeta],
    ['/apps/agirok/privacy', agirokPrivacyMeta],
    ['/apps/agirok/support', agirokSupportMeta],
    ['/apps/agirok/delete-account', agirokDeleteMeta],
    ['/apps/agirok/terms', agirokTermsMeta],
  ];

  it.each(cases)('%s: canonical은 지금 언어, 대체 주소는 ko·ja·en과 x-default(기본 언어 한국어 주소, 리다이렉트 주소 아님)', async (path, fn) => {
    const m = await meta(fn, 'ja');
    const suffix = path === '/' ? '' : path;
    expect(m.alternates?.canonical).toBe(`/ja${suffix}`);
    expect(m.alternates?.languages).toEqual({
      ko: `/ko${suffix}`,
      ja: `/ja${suffix}`,
      en: `/en${suffix}`,
      'x-default': `/ko${suffix}`,
    });
  });
});

describe('홈', () => {
  it('한국어: 사람 소개, 앱 5개(스토어·소개 링크), 유튜브·인프런, 새 소식, 의견 보내기·메일', async () => {
    const { container } = await renderPage(Home, 'ko');
    // 조요피는 회사가 아니라 사람(온라인 활동명)으로 소개한다
    const h1 = screen.getByRole('heading', { level: 1 }).textContent;
    expect(h1).toContain('조요피');
    expect(h1).toContain('오늘도 뭔가 만드는 중');
    expect(container.textContent).not.toMatch(/개발사|회사/);
    for (const name of ['돌멍타임', '쌤케줄', '아기록', 'LikeLoop', '신내림 받은 김대리']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
    // 출시한 앱은 App Store로, 아직인 앱은 상태 배지와 소개 페이지로
    expect(hrefs()).toEqual(
      expect.arrayContaining([
        'https://apps.apple.com/kr/app/id6833780121',
        'https://apps.apple.com/kr/app/id6835451326',
        'https://apps.apple.com/kr/app/id6836375163',
        'https://apps.apple.com/kr/app/id6834302496',
        '/ko/apps/agirok',
      ]),
    );
    // 앱 묶음은 h2 「앱」, 앱 이름은 그 아래 h3 (2026-11-29 홈 개편)
    expect(screen.getByRole('heading', { level: 2, name: '앱' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: '돌멍타임' })).toBeInTheDocument();
    // 스토어·유튜브·인프런처럼 사이트 밖으로 나가는 버튼은 새 창 + 접근 이름 끝 안내. 스토어 버튼은 앱 이름으로 구분한다
    const store = screen.getAllByRole('link', { name: /받으러 가기\(새 창에서 열려요\)$/ });
    expect(store.length).toBe(5);
    expect(store.every((a) => a.getAttribute('target') === '_blank')).toBe(true);
    expect(screen.getByRole('link', { name: '돌멍타임 받으러 가기(새 창에서 열려요)' })).toBeInTheDocument();
    // 받은 앱 사용자를 위해 출시 앱마다 지원·처리방침으로 바로 간다. 앱 이름 링크와 같은 곳인 「자세히 보기」는 없다
    expect(hrefs()).toEqual(expect.arrayContaining(['/ko/apps/rockgazing/support', '/ko/apps/rockgazing/privacy', '/ko/apps/ssamkejul/support']));
    expect(container.textContent).not.toContain('자세히 보기');
    // 인사의 장부 통계: 출시 앱·준비 중·강의·수강생. 「만드는 사람」은 뺐다
    const stats = container.querySelector('dl');
    expect(stats?.textContent).toMatch(/만든 앱\s*5/);
    expect(stats?.textContent).not.toMatch(/준비 중/); // 준비 중인 앱이 없으면 칸을 숨긴다(2026-12-12 아기록 출시로 0)
    expect(stats?.textContent).toMatch(/수강생\s*195/);
    expect(container.textContent).not.toContain('만드는 사람');
    // 헤더 「영상·강의」가 가리키는 묶음
    expect(container.querySelector('#media')).not.toBeNull();
    expect(screen.getByRole('link', { name: '채널 보기(새 창에서 열려요)' })).toHaveAttribute('target', '_blank');
    // 유튜브: 채널·최근 영상·쇼츠
    expect(hrefs()).toEqual(
      expect.arrayContaining(['https://www.youtube.com/@joyopi', 'https://www.youtube.com/watch?v=video01aaaa', 'https://www.youtube.com/shorts/short01aaaa']),
    );
    expect(container.textContent).toContain('동시성 문제 기본 개념 8분 컷!');
    // 인프런: 하루 한 번 가져온 숫자와 강의
    expect(container.textContent).toContain('수강생 195명 · 평점 5.0 · 수강평 22개');
    expect(hrefs()).toEqual(expect.arrayContaining(['https://www.inflearn.com/ko/users/1167019/@joyopi', 'https://www.inflearn.com/ko/course/distributed-transact-1']));
    // 새 소식: 앱 새 소식(앱 이름 붙여)과 사이트 소식
    // 최근 글이 바뀌어도 깨지지 않게 특정 글이 아니라 「앱 이름 · 제목」 모양만 본다
    expect(container.textContent).toMatch(/(돌멍타임|아기록|쌤케줄|LikeLoop|신내림 받은 김대리) · \S/);
    expect(hrefs()).toContain('/news');
    // 의견 보내기는 로그인 없이 창으로, 긴 문의는 메일
    expect(screen.getByRole('button', { name: '의견 보내기' })).toBeInTheDocument();
    expect(hasMailLink()).toBe(true);
    expect(container.textContent).toContain('같이 일하자는 제안은 메일로 보내 주세요');
    expect(hrefs()).not.toContain('/board');
    expect(container.innerHTML).not.toContain('/echo');
  });

  it('바깥 데이터를 못 읽으면: 유튜브는 채널 버튼만, 인프런은 숫자 없이 기본 강의 목록', async () => {
    const saved = { ...external };
    external.youtube = null;
    external.inflearn = null;
    try {
      const { container } = await renderPage(Home, 'ko');
      expect(hrefs()).toContain('https://www.youtube.com/@joyopi');
      expect(container.textContent).toContain('최근 영상은 채널에서 볼 수 있어요.');
      expect(container.textContent).not.toContain('수강생');
      expect(container.textContent).toContain('가장 쉬운 동시성 문제 - Race Condition');
    } finally {
      external.youtube = saved.youtube;
      external.inflearn = saved.inflearn;
    }
  });

  it('일본어·영어: 그 언어 문구와 스토어 이름·나라, 영상·강의는 한국어라고 알린다', async () => {
    const ja = await renderPage(Home, 'ja');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('今日も何かつくってます');
    expect(screen.getByRole('heading', { name: '石の子守り' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'せんせジュール' })).toBeInTheDocument();
    expect(hrefs()).toEqual(expect.arrayContaining(['https://apps.apple.com/jp/app/id6833780121', '/ja/apps/agirok']));
    expect(ja.container.textContent).toContain('動画と講座は韓国語です');
    expect(ja.container.textContent).toContain('受講生 195人');
    ja.unmount();

    const en = await renderPage(Home, 'en');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Always making something');
    expect(screen.getByRole('heading', { name: 'Rockgazing' })).toBeInTheDocument();
    expect(hrefs()).toEqual(expect.arrayContaining(['https://apps.apple.com/us/app/id6833780121', '/en/apps/agirok']));
    expect(en.container.textContent).toContain('Videos and courses are in Korean');
    // 사이트 소식은 한국어로만 쓰므로 영어 홈에는 앱 새 소식만
    expect(en.container.textContent).not.toContain('joyopi.com을 새로 꾸몄습니다');
  });
});

describe('앱 (제품)', () => {
  it('/{lang}/apps 는 앱 목록이다', async () => {
    await renderPage(AppsIndex, 'ko');
    expect((await meta(appsMeta, 'ko')).title).toBe('앱 — 조요피');
    expect((await meta(appsMeta, 'en')).title).toBe('Apps — JOYOPI');
    expect(screen.getByRole('heading', { level: 1, name: '앱' })).toBeInTheDocument();
    expect(hrefs()).toEqual(expect.arrayContaining(['/ko/apps/rockgazing', '/ko/apps/agirok']));
    // 2026-11-29 개편: 홈 앱 카드와 같은 방식. 스토어 버튼은 앱 이름으로 구분하고, 지원·처리방침으로 바로 간다.
    // 앱 이름(카드 전체)과 같은 곳으로 가는 「자세히 보기」는 없다
    expect(screen.getByRole('link', { name: '돌멍타임 받으러 가기(새 창에서 열려요)' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: '아기록 지원' })).toHaveAttribute('href', '/ko/apps/agirok/support');
    expect(document.body.textContent).not.toContain('자세히 보기');
    // 머리 칸 숫자: 낭독은 그 언어 문장으로
    expect(screen.getByRole('list', { name: '앱 수' }).textContent).toContain('전체 5');
  });

  it('돌멍타임(Rockgazing) 소개: 이름·특징·스토어 상태, 개인정보 처리방침·지원 링크', async () => {
    const { container } = await renderPage(RockgazingPage, 'ko');
    expect((await meta(rockgazingMeta, 'ko')).title).toBe('돌멍타임 — 조요피');
    expect(screen.getByRole('heading', { level: 1, name: '돌멍타임' })).toBeInTheDocument();
    expect(container.textContent).toContain('Rockgazing');
    // App Store에 공개된 앱은 그 언어의 나라 스토어로 보낸다
    expect(container.textContent).not.toContain('출시 준비 중');
    expect(hrefs()).toContain('https://apps.apple.com/kr/app/id6833780121');
    expect(container.textContent).toContain('내 돌에게 이름을 지어 줍니다.');
    expect(hrefs()).toEqual(expect.arrayContaining(['/ko/apps/rockgazing/privacy', '/ko/apps/rockgazing/support']));
  });

  it('아기록 소개: 이름·특징, 개인정보처리방침·지원·계정 삭제 링크 (언어별 이름)', async () => {
    const ko = await renderPage(AgirokPage, 'ko');
    expect((await meta(agirokMeta, 'ko')).title).toBe('아기록 — 조요피');
    expect(screen.getByRole('heading', { level: 1, name: '아기록' })).toBeInTheDocument();
    expect(hrefs()).toEqual(
      expect.arrayContaining(['/ko/apps/agirok/privacy', '/ko/apps/agirok/support', '/ko/apps/agirok/delete-account']),
    );
    ko.unmount();

    const ja = await renderPage(AgirokPage, 'ja');
    expect(screen.getByRole('heading', { level: 1, name: 'ベビろく' })).toBeInTheDocument();
    expect(hrefs()).toEqual(expect.arrayContaining(['https://apps.apple.com/jp/app/id6834302496', 'https://play.google.com/store/apps/details?id=com.joyopi.agirok']));
    ja.unmount();

    await renderPage(AgirokPage, 'en');
    expect((await meta(agirokMeta, 'en')).title).toBe('Agirok — JOYOPI');
    expect(screen.getByRole('heading', { level: 1, name: 'Agirok' })).toBeInTheDocument();
    expect(hrefs()).toEqual(expect.arrayContaining(['/en/apps/agirok/support']));
  });

  it('신내림 받은 김대리 소개: App Store·Google Play 버튼, 한국에서만 팔아 어느 언어든 한국 스토어로', async () => {
    const ko = await renderPage(MudangPage, 'ko');
    expect((await meta(mudangMeta, 'ko')).title).toBe('신내림 받은 김대리 — 조요피');
    expect(screen.getByRole('heading', { level: 1, name: '신내림 받은 김대리' })).toBeInTheDocument();
    expect(ko.container.textContent).toContain('₩4,400');
    expect(screen.getByRole('link', { name: 'Google Play에서 받기(새 창에서 열려요)' })).toHaveAttribute(
      'href',
      'https://play.google.com/store/apps/details?id=com.joyopi.mudang',
    );
    expect(hrefs()).toEqual(
      expect.arrayContaining(['https://apps.apple.com/kr/app/id6838665423', '/ko/apps/mudang/privacy', '/ko/apps/mudang/support', '/ko/apps/mudang/terms']),
    );
    ko.unmount();

    await renderPage(MudangPage, 'en');
    expect((await meta(mudangMeta, 'en')).title).toBe('Shaman Kim — JOYOPI');
    expect(hrefs()).toContain('https://apps.apple.com/kr/app/id6838665423');
    expect(hrefs()).not.toContain('https://apps.apple.com/us/app/id6838665423');
  });
});

describe('소개·소식·지원·약관·정책 (한국어만, 언어 없는 주소)', () => {
  it('소개: 조요피를 사람으로 소개하고(1인칭), 하는 일과 연락처를 적는다', () => {
    const { container } = render(<AboutPage />);
    expect(container.textContent).toContain('조요피입니다');
    expect(container.textContent).toContain('저는');
    expect(container.textContent).not.toMatch(/개발사|회사/);
    expect(aboutMeta.title).toBe('소개 — 조요피');
    expect(screen.getByRole('heading', { level: 1, name: '소개' })).toBeInTheDocument();
    expect(container.textContent).toContain('JOYOPI');
    expect(hasMailLink()).toBe(true);
    expect(hrefs()).toContain('/ko/apps');
  });

  it('소식: 날짜가 있는 글 목록(최신 먼저)', () => {
    const { container } = render(<NewsPage />);
    expect(newsMeta.title).toBe('소식 — 조요피');
    expect(screen.getByRole('heading', { level: 1, name: '소식' })).toBeInTheDocument();
    const dates = [...container.querySelectorAll('time')].map((t) => t.getAttribute('datetime') ?? '');
    expect(dates.length).toBeGreaterThanOrEqual(1);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('지원: 앱별 지원 페이지(한국어 주소)와 메일 문의 (게시판·로그인 없음)', () => {
    render(<SupportPage />);
    expect(supportMeta.title).toBe('지원 — 조요피');
    expect(screen.getByRole('heading', { level: 1, name: '지원' })).toBeInTheDocument();
    expect(hrefs()).toEqual(
      expect.arrayContaining(['/ko/apps/rockgazing/support', '/ko/apps/agirok/support', '/ko/apps/agirok/delete-account']),
    );
    expect(hrefs()).not.toContain('/board');
    expect(hasMailLink()).toBe(true);
  });

  it('약관·정책: 앱별 개인정보 처리방침과 계정 삭제 안내', () => {
    render(<PoliciesPage />);
    expect(policiesMeta.title).toBe('약관·정책 — 조요피');
    expect(screen.getByRole('heading', { level: 1, name: '약관·정책' })).toBeInTheDocument();
    expect(hrefs()).toEqual(
      expect.arrayContaining([
        '/ko/apps/rockgazing/privacy',
        '/en/apps/rockgazing/privacy',
        '/ja/apps/rockgazing/privacy',
        '/ko/apps/agirok/privacy',
        '/en/apps/agirok/privacy',
        '/ja/apps/agirok/privacy',
        '/ko/apps/agirok/delete-account',
      ]),
    );
    expect(document.body.textContent).not.toContain('준비 중');
  });
});

describe('에코', () => {
  it('검색엔진에 나오지 않게 noindex 로 둔다', () => {
    expect(echoMeta.robots).toEqual({ index: false, follow: false });
  });

  it('로그인 없이 누구나 연다 (레이아웃이 하위 페이지를 그대로 그린다)', () => {
    expect(EchoLayout({ children: 'echo-page' })).toBe('echo-page');
  });
});

describe('돌멍타임(Rockgazing) 문서 — 언어별 페이지는 그 언어 하나만', () => {
  it('개인정보 처리방침(ko): 제목, 필수 항목, 문의 메일. 다른 언어 구역은 없다', async () => {
    const { container } = await renderPage(RockgazingPrivacy, 'ko');
    expect((await meta(rockgazingPrivacyMeta, 'ko')).title).toBe('돌멍타임 개인정보처리방침');
    expect(container.querySelector('section#ko')).toHaveAttribute('lang', 'ko');
    expect(container.querySelector('section#en')).toBeNull();
    expect(container.querySelector('section#ja')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: '돌멍타임 개인정보처리방침' })).toBeInTheDocument();
    expect(hasMailLink()).toBe(true);
    const text = container.textContent ?? '';
    // 1.0.0 동작: 분석·오류 수집(PostHog, 독일 저장)과 실제 날씨(위치, Apple WeatherKit)
    for (const item of ['PostHog Inc.', '독일', '국외 이전', '보유 기간', '1년', '위탁', '거부', 'WeatherKit', '13세 미만']) {
      expect(text).toContain(item);
    }
    // 저장 위치: iOS Keychain·Apple 구매 기록, Android Block Store. iCloud는 쓰지 않는다
    expect(text).toContain('Keychain');
    expect(text).toContain('Block Store');
    expect(text).toContain('구매 기록');
    expect(text).not.toContain('iCloud');
    expect(text).not.toMatch(/개발자 서버로 보내는 개인정보가 없습니다|분석 도구가 없습니다/);
    // PostHog가 받는 IP 주소와 그로 추정한 국가·도시(처리 항목·국외 이전 항목 모두), 정확한 위치는 받지 않음
    expect(text.match(/IP 주소/g)?.length ?? 0).toBeGreaterThanOrEqual(3);
    expect(text).toContain('국가·도시');
    expect(screen.getByRole('note').textContent).toContain('정확한 위치는 받지 않습니다');
    expect(screen.getByRole('note').textContent).toContain('IP 주소');
    // 실제로 보내지 않는 기기 종류·언어는 적지 않는다. 상품 이름은 앱 화면 문구
    expect(text).not.toMatch(/기기 종류|운영체제 버전/);
    expect(text).toContain('해시');
    expect(text).toContain('다른 돌 만나기');
  });

  it('개인정보 처리방침(en·ja): 그 언어 본문만', async () => {
    const en = await renderPage(RockgazingPrivacy, 'en');
    expect((await meta(rockgazingPrivacyMeta, 'en')).title).toBe('Rockgazing Privacy Policy');
    expect(en.container.querySelector('section#en')).toHaveAttribute('lang', 'en');
    expect(en.container.querySelector('section#ko')).toBeNull();
    for (const item of ['Germany', 'International transfer']) expect(en.container.textContent).toContain(item);
    expect(en.container.textContent).not.toMatch(/no sign-up, login, advertising, tracking, or\s+analytics/);
    expect(en.container.textContent).toContain('IP address');
    expect(en.container.textContent).toContain('country and city');
    expect(en.container.textContent).toContain('Meet another stone');
    expect(en.container.textContent).not.toMatch(/Device model|Meet a stone/);
    en.unmount();

    const ja = await renderPage(RockgazingPrivacy, 'ja');
    expect(screen.getByRole('heading', { level: 1, name: '石の子守り プライバシーポリシー' })).toBeInTheDocument();
    for (const item of ['ドイツ', '国外移転', 'IP アドレス', '国・都市', 'ほかの石に出会う']) expect(ja.container.textContent).toContain(item);
    expect(ja.container.textContent).not.toMatch(/端末の機種|「石に出会う」/);
    expect(ja.container.textContent).not.toContain('독일');
  });

  it('지원: 언어별 한 페이지, 자주 묻는 질문, 환불 안내 (사업자 정보는 그 언어의 공통 푸터가 맡는다)', async () => {
    const ko = await renderPage(RockgazingSupport, 'ko');
    expect((await meta(rockgazingSupportMeta, 'ko')).title).toBe('돌멍타임 지원');
    expect(ko.container.textContent).toContain('reportaproblem.apple.com');
    expect(ko.container.textContent).toContain('다른 돌 만나기');
    expect(ko.container.querySelector('section#en')).toBeNull();
    expect(screen.queryByText('사업자등록번호')).not.toBeInTheDocument();
    expect(hasMailLink()).toBe(true);
    ko.unmount();

    const en = await renderPage(RockgazingSupport, 'en');
    expect(en.container.querySelector('section#en')).not.toBeNull();
    expect(en.container.querySelector('section#ja')).toBeNull();
    expect(en.container.textContent).toContain('reportaproblem.apple.com');
    expect(en.container.textContent).toContain('Meet another stone');
    expect(en.container.textContent).not.toContain('Meet a stone');
  });
});

describe('아기록 문서', () => {
  it('개인정보처리방침(ko): 제목, 필수 항목, 광고에 쓰지 않는다는 강조, PostHog 반영, 해외 이용자 안내', async () => {
    const { container } = await renderPage(AgirokPrivacy, 'ko');
    expect((await meta(agirokPrivacyMeta, 'ko')).title).toBe('아기록 개인정보처리방침');
    expect(screen.getByRole('heading', { level: 1, name: '아기록 개인정보처리방침' })).toBeInTheDocument();
    const text = container.textContent ?? '';
    for (const item of ['보유', '파기', '제3자 제공', '위탁', '국외 이전', '안전성 확보', '광고 식별자', '보호책임자', '변경']) {
      expect(text).toContain(item);
    }
    // 분석·오류 수집은 PostHog(독일, 1년), IP 주소와 대략적 위치. Firebase Analytics·Crashlytics는 없다
    for (const item of ['PostHog Inc.', '독일', 'IP 주소', '국가·도시', '1년', 'Vercel Inc.', '탈퇴 요청 처리']) expect(text).toContain(item);
    expect(text).not.toMatch(/Firebase Analytics|Crashlytics/);
    // 해외 이용자: GDPR 법적 근거·권리, 일본 APPI, 캘리포니아, 아동
    for (const item of [
      '해외 이용자에 대한 추가 안내',
      'GDPR',
      '정당한 이익',
      '처리 제한',
      '이동',
      '반대',
      '감독기관',
      '표준계약조항',
      'APPI',
      'CCPA',
      '한국어판이 우선',
    ]) {
      expect(text).toContain(item);
    }
    expect(screen.getByRole('note').textContent).toContain('광고에 쓰지 않');
    expect(text).not.toMatch(/\[이름\]|\[이메일\]|\[YYYY-MM-DD\]/);
    expect(hasMailLink()).toBe(true);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(text).toContain('최종 수정일: 2026-11-21');
  });

  it.each([
    [
      'ja',
      'ベビろく プライバシーポリシー',
      ['Vercel Inc.', '退会リクエストの処理', 'PostHog Inc.', 'ドイツ', 'IP アドレス', '国・都市', '1年', 'GDPR', '正当な利益', '取り扱いの制限', 'データポータビリティ', '異議', '監督機関', '標準契約条項', 'CCPA', '韓国語版が優先', '広告のプライバシー設定', '退会してデータを削除', '広告を非表示'],
    ],
    [
      'en',
      'Agirok Privacy Policy',
      ['Vercel Inc.', 'account deletion requests', 'PostHog Inc.', 'Germany', 'IP address', 'country and city', '1 year', 'GDPR', 'Legitimate interests', 'restrict its processing', 'data portability', 'right to object', 'supervisory authority', 'standard contractual clauses', 'cross-context behavioral advertising', 'Korean version prevails', 'Ad privacy settings', 'Delete account and data', 'Remove ads'],
    ],
  ] as const)('개인정보처리방침(%s): 번역본만, 앱 화면 문구, PostHog·GDPR 권리, Firebase Analytics·Crashlytics 없음', async (lang, title, items) => {
    const { container } = await renderPage(AgirokPrivacy, lang);
    expect((await meta(agirokPrivacyMeta, lang)).title).toBe(title);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(container.querySelector(`section#${lang}`)).toHaveAttribute('lang', lang);
    expect(container.querySelector('section#ko')).toBeNull();
    // 「번역 준비 중」 안내는 없다
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    const text = container.textContent ?? '';
    for (const item of items) expect(text).toContain(item);
    expect(text).not.toMatch(/Firebase Analytics|Crashlytics|翻訳準備中|being translated/);
    expect(text).not.toMatch(/개인정보|광고 식별자/);
    expect(screen.getByRole('note')).toBeInTheDocument();
    expect(hasMailLink()).toBe(true);
    // 본문 안 링크는 그 언어 페이지로
    expect(hrefs()).toContain(`/${lang}/apps/agirok/delete-account`);
  });

  it('지원: 자주 묻는 질문, 계정 삭제 페이지 링크', async () => {
    const { container } = await renderPage(AgirokSupport, 'ko');
    expect((await meta(agirokSupportMeta, 'ko')).title).toBe('아기록 지원');
    expect(container.textContent).toContain('초대 코드');
    expect(container.textContent).toContain('광고 제거');
    expect(hrefs()).toContain('/ko/apps/agirok/delete-account');
  });

  it('계정·데이터 삭제: 앱 이름과 개발자, 앱에서 지우는 법, 앱 없이 요청하는 법', async () => {
    const { container } = await renderPage(AgirokDeleteAccount, 'ko');
    expect((await meta(agirokDeleteMeta, 'ko')).title).toBe('아기록 계정·데이터 삭제');
    const text = container.textContent ?? '';
    expect(text).toContain('아기록');
    expect(text).toContain('JOYOPI');
    expect(text).toContain('탈퇴하고 데이터 지우기');
    expect(text).toContain('아기록 계정 삭제 요청');
    expect(text).toContain('영업일 7일');
    // 앱 사용 통계·오류 정보는 계정과 연결하지 않아 수집일로부터 1년 보관(PostHog, 독일)
    expect(text).toContain('PostHog');
    expect(text).toContain('1년');
    expect(text).not.toContain('Google의 보유 기간');
    expect(hasMailLink()).toBe(true);
    expect(within(container).getAllByRole('link').map((a) => a.getAttribute('href'))).toContain('/ko/apps/agirok/privacy');
  });

  it('지원(ja·en): 번역본만 보여 주고, 버튼 이름은 앱 화면 문구, 계정 삭제 링크는 그 언어 주소', async () => {
    const ja = await renderPage(AgirokSupport, 'ja');
    expect((await meta(agirokSupportMeta, 'ja')).title).toBe('ベビろく サポート');
    expect(ja.container.querySelector('section#ja')).toHaveAttribute('lang', 'ja');
    expect(ja.container.querySelector('section#ko')).toBeNull();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    for (const item of ['招待コードを作る', '招待コードを受け取りました', '購入を復元', '退会してデータを削除', 'reportaproblem.apple.com']) {
      expect(ja.container.textContent).toContain(item);
    }
    expect(hrefs()).toContain('/ja/apps/agirok/delete-account');
    expect(hasMailLink()).toBe(true);
    ja.unmount();

    const en = await renderPage(AgirokSupport, 'en');
    expect((await meta(agirokSupportMeta, 'en')).title).toBe('Agirok Support');
    for (const item of ['Create invite code', 'I have an invite code', 'Restore purchase', 'Delete account and data']) {
      expect(en.container.textContent).toContain(item);
    }
    expect(en.container.textContent).not.toContain('초대 코드');
    expect(hrefs()).toContain('/en/apps/agirok/delete-account');
  });

  it.each([
    ['ko', '아기록 이용약관', '의료 조언이 아닙니다', '탈퇴하고 데이터 지우기', '대한민국 법'],
    ['ja', 'ベビろく 利用規約', '医療上の助言ではありません', '退会してデータを削除', '大韓民国の法律'],
    ['en', 'Agirok Terms of Use', 'Not medical advice', 'Delete account and data', 'Republic of Korea'],
  ] as const)('이용약관(%s): 제목, 의료 조언 아님, 탈퇴 메뉴 이름, 준거법, 처리방침·지원 링크', async (lang, title, medical, deleteMenu, law) => {
    const { container } = await renderPage(AgirokTerms, lang);
    expect((await meta(agirokTermsMeta, lang)).title).toBe(title);
    const text = container.textContent ?? '';
    expect(container.querySelector(`section#${lang}`)).toHaveAttribute('lang', lang);
    expect(text).toContain(medical);
    expect(text).toContain(deleteMenu);
    expect(text).toContain(law);
    expect(text).toContain('JOYOPI');
    expect(hasMailLink()).toBe(true);
    expect(hrefs()).toEqual(expect.arrayContaining([`/${lang}/apps/agirok/privacy`, `/${lang}/apps/agirok/support`]));
  });

  it.each([
    ['ja', 'ベビろく', '退会してデータを削除', 'ベビろく アカウント削除依頼', '7営業日'],
    ['en', 'Agirok', 'Delete account and data', 'Agirok account deletion request', '7 business days'],
  ] as const)('계정·데이터 삭제(%s): 앱 이름과 개발자(JOYOPI), 앱에서 지우는 법, 앱 없이 요청하는 법', async (lang, name, button, subject, days) => {
    const { container } = await renderPage(AgirokDeleteAccount, lang);
    const text = container.textContent ?? '';
    expect(container.querySelector(`section#${lang}`)).toHaveAttribute('lang', lang);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(text).toContain(name);
    expect(text).toContain('JOYOPI');
    expect(text).toContain(button);
    expect(text).toContain(subject);
    expect(text).toContain(days);
    expect(text).toContain('PostHog');
    expect(text).not.toMatch(/Google’s retention period|Google の保存期間/);
    expect(hasMailLink()).toBe(true);
    expect(hrefs()).toContain(`/${lang}/apps/agirok/privacy`);
  });
});
