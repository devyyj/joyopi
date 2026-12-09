"""
강의 자료(아티팩트 「시스템 디자인 실전 강의 자료」의 index.html)를 사이트용 데이터로 바꾼다.

    python scripts/learn/import_system_design.py <자료 index.html 경로>

- 자료를 헤드리스 Chromium(Playwright)으로 열어 그림 스크립트(il/*.js)까지 그린 뒤 DOM을 읽는다.
  그래서 자료 폴더에 il/ 폴더가 함께 있어야 한다.
- 결과
  - app/(korean)/learn/_content/system-design/course.json: 장·영상·용어 사전(본문은 HTML 조각)
  - app/(korean)/learn/_content/system-design/lecture.css: 자료 스타일을 `.lecture` 안으로 가둔 것
- 더 이상 쓰지 않는다(2026-12-09). 이제 웹(course.json·lecture.css)이 정본이고 아티팩트와 연동하지 않는다.
  자료는 위 두 파일을 직접 고친다. 이 스크립트를 돌리면 웹에서 고친 내용을 덮어쓰므로,
  실수로 돌지 않게 --force 없이는 실행을 거절한다.
"""
import json
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'app' / '(korean)' / 'learn' / '_content' / 'system-design'

EXTRACT = r"""() => {
  const clean = (el) => {
    const c = el.cloneNode(true);
    c.querySelectorAll('script, .mermaid-src').forEach((s) => s.remove());
    return c;
  };
  const html = (els) => els.map((e) => clean(e).outerHTML).join('\n');
  const vid = (d) => {
    const s = d.querySelector(':scope > summary');
    const body = d.querySelector(':scope > .vbody');
    return {
      no: (s.querySelector('.no') || {}).textContent?.trim() || '',
      title: (s.querySelector('.vt') || {}).textContent?.trim() || '',
      key: (s.querySelector('.key') || {}).textContent?.trim() || '',
      tags: [...s.querySelectorAll('.tag')].map((t) => t.textContent.trim()),
      body: body ? clean(body).innerHTML : '',
    };
  };
  const sections = [...document.querySelectorAll('section.panel[id]')];
  const chapters = [];
  let glossary = null;
  for (const sec of sections) {
    const head = sec.querySelector(':scope > .panel-head');
    const kids = [...sec.children].filter((c) => c !== head);
    const firstVid = kids.findIndex((c) => c.matches('details.vid'));
    let lastVid = -1;
    kids.forEach((c, i) => { if (c.matches('details.vid')) lastVid = i; });
    const data = {
      id: sec.id,
      title: head.querySelector('h2')?.textContent.trim() || '',
      lead: head.querySelector('p')?.innerHTML || '',
      before: html(kids.slice(0, firstVid)),
      after: html(kids.slice(lastVid + 1)),
      videos: kids.filter((c) => c.matches('details.vid')).map(vid),
    };
    if (sec.id === 'gl') glossary = data; else chapters.push(data);
  }
  const tabs = Object.fromEntries([...document.querySelectorAll('.tab')].map((t) => [t.getAttribute('aria-controls'), t.textContent.trim()]));
  return { title: document.querySelector('h1').textContent.trim(), chapters, glossary, tabs };
}"""


def slug(no: str) -> str:
    return no.replace('정리', 'summary').replace('-T', '-task')


# ---- 스타일: 자료 CSS를 .lecture 안으로 가둔다 ----
DROP = re.compile(r'(^|[\s,>+~])(\.tabs?|\.panel|\.wrap|\.toolbar|\.legend|\.eyebrow|\.lede|details\.changes|\.tag\.only|body::before|h1)\b')


def scope_selector(sel: str) -> str | None:
    sel = sel.strip()
    if not sel or DROP.search(' ' + sel):
        return None
    sel = re.sub(r':root(:not\([^)]*\))?(\[data-theme="dark"\])?', '', sel).strip()
    if sel in ('', 'html', 'body'):
        return '.lecture'
    sel = re.sub(r'^(html|body)\s+', '', sel)
    if sel.startswith('*'):
        return '.lecture ' + sel
    return '.lecture ' + sel


def scope_rules(css: str) -> str:
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out = []
    i = 0
    while i < len(css):
        while i < len(css) and css[i].isspace():
            i += 1
        if css.startswith('@media', i):
            j = css.index('{', i)
            cond = css[i:j].strip()
            depth, k = 1, j + 1
            while depth:
                if css[k] == '{':
                    depth += 1
                elif css[k] == '}':
                    depth -= 1
                k += 1
            inner = scope_rules(css[j + 1:k - 1])
            if 'prefers-color-scheme' in cond and 'dark' in cond:
                # 사이트 다크 모드는 OS 설정이 아니라 <html class="dark">로 켠다(app/components/theme.ts)
                out.append(inner.replace('.lecture', '.dark .lecture'))
            elif inner.strip():
                out.append(f'{cond}{{{inner}}}')
            i = k
            continue
        j = css.find('{', i)
        if j < 0:
            break
        k = css.index('}', j)
        sels, body = css[i:j], css[j + 1:k]
        i = k + 1
        if '[data-theme="dark"]' in sels:
            continue  # 사이트는 data-theme을 쓰지 않는다(prefers-color-scheme만)
        scoped = [s for s in (scope_selector(x) for x in sels.split(',')) if s]
        if scoped:
            out.append(f"{','.join(dict.fromkeys(scoped))}{{{body}}}")
    return '\n'.join(out)


# 사이트 바탕(크림)에 맞춘 색. 그림의 의미 색(accent·good·warn·bad)은 자료 그대로 둔다
SITE_VARS = """
.lecture{--bg:#ffffff;--surface:#ffffff;--line:#E6E0D2;--grid:#F1EDE3;--code-bg:#F4F0E7;--fg:#1B1B1B;--fg2:#5F594F;--fg3:#8A8170}
.dark .lecture{--bg:#161513;--surface:#1B1A17;--line:#34312C;--grid:#24221E;--code-bg:#211F1C;--fg:#F5F2EA;--fg2:#B3AC9F;--fg3:#8A8478}
/* 사이트 쪽 덮어쓰기: 영상 본문은 이미 카드 안에 있다 */
.lecture .vbody{padding:0;gap:14px}
.lecture .vbody p{max-width:none}
/* Tailwind 기본 초기화가 지운 목록 기호를 되살린다 */
.lecture ul{list-style:disc}.lecture ol{list-style:decimal}
.lecture details>summary{display:list-item}
"""


def main():
    if '--force' not in sys.argv:
        sys.exit('더 이상 쓰지 않는 스크립트다. 웹이 정본이라 돌리면 웹에서 고친 내용을 덮어쓴다. 꼭 필요하면 --force를 붙인다.')
    sys.argv.remove('--force')
    src = pathlib.Path(sys.argv[1]).resolve()
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        pg = b.new_page(color_scheme='light')
        pg.goto(src.as_uri())
        pg.wait_for_timeout(1000)
        data = pg.evaluate(EXTRACT)
        styles = pg.evaluate("() => [...document.querySelectorAll('style')].map((s) => s.textContent)")
        b.close()

    for ch in data['chapters']:
        ch['short'] = data['tabs'].get(ch['id'], ch['title'])
        for v in ch['videos']:
            v['slug'] = slug(v['no'])
    # 그림 스크립트가 넣은 <style>(예: .t4)도 함께 가둔다. 첫 블록은 아티팩트 기본 리셋이라 뺀다
    css = '\n'.join(scope_rules(s) for s in styles[1:])
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'course.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf8')
    (OUT / 'lecture.css').write_text('/* 자동 생성: scripts/learn/import_system_design.py. 직접 고치지 않는다 */\n' + css + SITE_VARS, encoding='utf8')
    n = sum(len(c['videos']) for c in data['chapters'])
    print(f"장 {len(data['chapters'])}개, 항목 {n}개, 용어 묶음 {len(data['glossary']['videos'])}개, CSS {len(css):,}자")


if __name__ == '__main__':
    main()
