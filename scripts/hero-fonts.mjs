// 홈 제목(h1)에 쓰는 글자만 담은 작은 글꼴 파일을 만든다(2026-11-29 홈 개편).
// 전체 Jua·M PLUS Rounded는 글자 범위별로 나눠 늦게 받기 때문에, 제목이 시스템 글꼴로 먼저 그려졌다가
// 바뀌며 줄이 다시 흐른다(CLS). 제목 글자만 담은 파일을 미리 받아(preload) 처음부터 같은 글꼴로 그린다.
//
// 제목 문구(app/_i18n/dictionary.ts 의 home.title)를 바꾸면 다시 실행한다:
//   node scripts/hero-fonts.mjs
// 빠진 글자가 있어도 화면은 깨지지 않는다(그 글자만 전체 Jua·M PLUS로 그려진다).
import { readFileSync, writeFileSync } from 'node:fs';

const dict = readFileSync(new URL('../app/_i18n/dictionary.ts', import.meta.url), 'utf8');
const titles = [...dict.matchAll(/^\s+title: \['([^']+)', '([^']+)'\],/gm)].map((m) => m[1] + m[2]);
if (titles.length !== 3) throw new Error(`home.title을 3개(ko·ja·en) 찾지 못했습니다: ${titles.length}`);
const unique = (s) => [...new Set([...s.replace(/\s/g, '')])].join('');
const pick = (s, re) => unique([...s].filter((c) => re.test(c)).join(''));
const all = titles.join('');

// 글자 범위별로 나눠, 언어마다 필요한 파일만 미리 받게 한다(app/globals.css @font-face 「joyopi-hero」, 홈 page.tsx preload)
const FONTS = [
  // 한국어 제목의 한글: Jua
  { family: 'Jua', weight: 400, text: pick(all, /[가-힯]/), out: 'hero-ko.woff2' },
  // 영어 제목과 일본어 제목의 JOYOPI: Jua 라틴
  { family: 'Jua', weight: 400, text: pick(all, /[ -ÿ]/), out: 'hero-latin.woff2' },
  // 일본어 제목의 가나·한자: M PLUS Rounded 1c 700
  { family: 'M PLUS Rounded 1c', weight: 700, text: pick(all, /[　-鿿]/), out: 'hero-ja.woff2' },
];

// woff2를 받으려면 요즘 브라우저의 User-Agent가 필요하다
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

for (const f of FONTS) {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family)}:wght@${f.weight}&text=${encodeURIComponent(f.text)}`;
  const css = await (await fetch(url, { headers: { 'User-Agent': UA } })).text();
  const src = css.match(/url\((https:[^)]+)\)\s*format\('woff2'\)/)?.[1];
  if (!src) throw new Error(`${f.family}: woff2 주소를 찾지 못했습니다\n${css}`);
  const buf = Buffer.from(await (await fetch(src)).arrayBuffer());
  writeFileSync(new URL(`../public/fonts/${f.out}`, import.meta.url), buf);
  console.log(`${f.out}: ${buf.length} bytes, ${[...f.text].length}글자 (${f.text})`);
}
