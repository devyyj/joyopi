import type { ReactNode } from 'react';
import { Jua, M_PLUS_Rounded_1c, JetBrains_Mono } from 'next/font/google';
import type { Lang } from '@/app/_i18n/config';
import MainHeader from './main-header';
import SiteFooter from './site-footer';
import { DialogProvider } from './ui/dialog-provider';
import { themeInitScript } from './theme';

// 둥근 제목 글꼴(font-display): 한글은 Jua, 일본어는 M PLUS Rounded 1c. 글자 범위별로 나눠 받으므로 미리 받지 않는다.
// 홈 h1은 제목 글자만 담은 작은 파일을 따로 미리 받는다(globals.css 「joyopi-hero」). 본문은 시스템 글꼴이라 Geist는 받지 않는다
const jua = Jua({ weight: '400', subsets: ['latin'], variable: '--font-jua', preload: false });
const mplusRounded = M_PLUS_Rounded_1c({ weight: '700', subsets: ['latin'], variable: '--font-mplus-rounded', preload: false });
// 브랜드 프롬프트(`> hello_`)
const jetbrainsMono = JetBrains_Mono({ weight: '800', subsets: ['latin'], variable: '--font-jetbrains' });

/** 두 루트 레이아웃(언어별 `app/[lang]`, 한국어 전용 `app/(korean)`)이 `<html>`에 같이 붙이는 클래스 */
export const htmlClassName = `${jua.variable} ${mplusRounded.variable} ${jetbrainsMono.variable} h-full antialiased`;
export const bodyClassName = 'min-h-full flex flex-col bg-background text-foreground';

/**
 * 두 루트 레이아웃의 `<head>`에 넣는 테마 스크립트. 다크를 고른 사람의 첫 화면 깜빡임을 막는다.
 * `<html>`의 class가 서버 HTML과 달라지므로 레이아웃은 `<html suppressHydrationWarning>`을 함께 둔다.
 */
export const ThemeScript = () => <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />;

/** 헤더·본문·푸터. 루트 레이아웃의 `<body>` 안에 둔다. */
export default function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <DialogProvider>
      <MainHeader lang={lang} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <SiteFooter lang={lang} />
    </DialogProvider>
  );
}
