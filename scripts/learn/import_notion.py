"""
노션 강의 자료(「인프런 조요피 강의 자료」 아래 강의 페이지)를 사이트용 데이터로 바꾼다.

    python scripts/learn/import_notion.py <강의 주소 이름> <노션 원문 폴더>
    예) python scripts/learn/import_notion.py race-condition C:/.../notion/race-condition

- 원문 폴더: 노션 MCP(notion-fetch)로 받은 페이지 마크다운 `NN-<페이지id>.md`(첫 줄 `<!-- title: 제목 -->`)와
  그림 `files/…`, 그림 대응표 `files/map.json`({"원문 참조": "files/파일"}).
- 결과
  - app/(korean)/learn/_content/<강의>/course.json: 장 하나에 페이지들(본문은 HTML 조각)
  - public/learn/<강의>/: 그림(웹용 webp)
- mermaid 다이어그램은 헤드리스 Chromium(Playwright)에서 mermaid로 미리 SVG를 그려 넣는다(브라우저에서 스크립트를 돌리지 않게).
- 필요한 것: pip install markdown-it-py pillow playwright
- 노션이 정본이다. 자료를 고치면 노션을 먼저 고치고, 원문을 다시 받아 이 스크립트를 돌린다.
"""
import json
import pathlib
import re
import sys
import textwrap

from markdown_it import MarkdownIt
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]

# 강의별 페이지 순서와 주소 이름(노션 페이지 id → slug). 제목은 노션 원문에서 읽는다
COURSES = {
    'race-condition': {
        'title': '가장 쉬운 동시성 문제 - Race Condition',
        'items': [
            ('2a853011e66a8057a0b5d915a57d95f6', 'intro'),
            ('26b53011e66a8066adc8fe2ad83a55f2', 'concurrency-issue'),
            ('26b53011e66a80698e25ed9193027458', 'practice-1'),
            ('26b53011e66a8006b760da9fbed25c2a', 'practice-2'),
            ('26b53011e66a80be81a9e48e5fd6d31b', 'practice-3'),
        ],
    },
    'distributed-transaction': {
        'title': '코드로 끝내는 분산 트랜잭션 (feat. AI Agent)',
        'items': [
            ('2cd53011e66a80aaac61c95782742c72', 'intro'),
            ('2cf53011e66a80a1a708cc25de40b089', 'setup'),
            ('2d653011e66a808fb5dcd9b8b93cfe27', 'step-1'),
            ('2d653011e66a80a89138dafe2dba7ada', 'step-2'),
            ('2d653011e66a8083836cf1dba43dc808', 'step-3'),
            ('2d653011e66a80dd92fffbcd2b8cc9d7', 'step-4'),
            ('2d653011e66a80bb923fe34d23c90142', 'step-5'),
            ('2d653011e66a80c4a106da9326a3c764', 'step-6'),
            ('2d653011e66a803dae02cd810961bfba', 'step-7'),
            ('2d653011e66a80cba016d9631e4c1099', 'step-8'),
            ('2d653011e66a80df95e1eec4b30abf86', 'step-9'),
        ],
    },
}

md = MarkdownIt('commonmark', {'html': True}).enable('table').enable('strikethrough')


def attr(tag: str, name: str) -> str:
    m = re.search(name + r'="([^"]*)"', tag)
    return m.group(1) if m else ''


def innermost(pattern: str, text: str, fn) -> str:
    """중첩될 수 있는 블록 태그를 안쪽부터 바꾼다"""
    rx = re.compile(pattern, re.S | re.M)
    while True:
        new = rx.sub(fn, text)
        if new == text:
            return new
        text = new


def reindent(indent: str, html: str) -> str:
    """목록 안에 있던 블록은 원래 들여쓰기를 되살려 목록 항목 안에 머물게 한다"""
    return indent + '\n'.join((indent + ln) if ln.strip() else '' for ln in html.split('\n')).lstrip(' \t')


def block(inner: str) -> str:
    """HTML 블록 안의 마크다운이 마크다운으로 읽히도록 들여쓰기를 없애고 빈 줄로 감싼다"""
    return '\n\n' + textwrap.dedent(inner.strip('\n')) + '\n\n'


class Converter:
    def __init__(self, course: str, src: pathlib.Path):
        self.course = course
        self.src = src
        mp = src / 'files' / 'map.json'
        self.files = json.loads(mp.read_text(encoding='utf8')) if mp.exists() else {}
        self.out_img = ROOT / 'public' / 'learn' / course
        self.used = set()
        self.mermaid = []  # 그릴 mermaid 원문(자리표 순서)

    def image(self, source: str) -> str:
        local = self.files.get(source)
        if not local:
            # 대응표에 없으면 같은 블록 id로 찾는다
            bid = re.search(r'notion-file-block://([0-9a-f-]+)', source)
            cand = [v for k, v in self.files.items() if bid and bid.group(1) in k]
            local = cand[0] if cand else None
        if not local:
            if source.startswith('http'):
                return source
            raise SystemExit(f'그림을 찾지 못했습니다: {source}')
        path = self.src / local
        name = pathlib.Path(local).stem + '.webp'
        self.out_img.mkdir(parents=True, exist_ok=True)
        dst = self.out_img / name
        if not dst.exists():
            im = Image.open(path)
            im = im.convert('RGBA') if im.mode in ('P', 'LA') else im
            if im.width > 1600:
                im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
            im.save(dst, 'WEBP', quality=82, method=6)
        self.used.add(name)
        return f'/learn/{self.course}/{name}'

    def convert(self, text: str) -> str:
        text = re.sub(r'^<!-- title:.*?-->\n', '', text)
        text = re.sub(r'<table-of-contents[^>]*/>', '', text)
        text = re.sub(r'^\s*<(empty-block|p)\s*/>\s*$', '', text, flags=re.M)
        text = re.sub(r'\s*\{color="[^"]*"\}', '', text)
        text = text.replace('$\\rightarrow$', '→').replace('$\\leftarrow$', '←')

        def mer(m):
            self.mermaid.append(textwrap.dedent(m.group(2)))
            return f'{m.group(1)}<div class="mermaid-fig" data-i="{len(self.mermaid) - 1}"></div>\n'

        text = re.sub(r'^([ \t]*)```mermaid\n(.*?)^[ \t]*```[ \t]*$', mer, text, flags=re.S | re.M)

        def img(m):
            tag = m.group(0)
            src = self.image(attr(tag, 'source') or attr(tag, 'src'))
            cap = attr(tag, 'caption')
            fc = f'<figcaption>{cap}</figcaption>' if cap else ''
            return f'\n<figure><img src="{src}" alt="{cap}" loading="lazy">{fc}</figure>\n'

        text = re.sub(r'<image\b[^>]*?/>', img, text)

        def callout(m):
            icon = attr(m.group(2), 'icon')
            return reindent(m.group(1), f'<div class="callout"><span class="icon" aria-hidden="true">{icon}</span><div>{block(m.group(3))}</div></div>')

        text = innermost(r'^([ \t]*)<callout([^>]*)>((?:(?!<callout).)*?)</callout>', text, callout)

        def toggle(m):
            first, _, rest = m.group(3).strip('\n').partition('\n')
            return reindent(m.group(1), f'<details><summary>{re.sub(r'\\([\\`*_{}\[\]()#+.!~-])', r'\1', first.strip())}</summary><div>{block(rest)}</div></details>')

        text = innermost(r'^([ \t]*)<toggle([^>]*)>((?:(?!<toggle).)*?)</toggle>', text, toggle)

        def columns(m):
            cols = re.findall(r'<column[^>]*>(.*?)</column>', m.group(1), re.S)
            return '<div class="columns">' + ''.join(f'<div>{block(c)}</div>' for c in cols) + '</div>'

        text = re.sub(r'<columns[^>]*>(.*?)</columns>', columns, text, flags=re.S)
        text = re.sub(r'<mention-page url="([^"]*)"\s*/>', r'<a href="\1">\1</a>', text)
        text = re.sub(r'<mention-page url="([^"]*)">(.*?)</mention-page>', r'<a href="\1">\2</a>', text)
        text = re.sub(r'<page url="([^"]*)">(.*?)</page>', r'<a href="\1">\2</a>', text, flags=re.S)
        text = re.sub(r'<bookmark url="([^"]*)"\s*/>', r'<a class="bookmark" href="\1">\1</a>', text)
        # 표 안의 빈 줄이 HTML 블록을 끊지 않게 표는 한 덩어리로 둔다
        text = re.sub(r'<table\b.*?</table>', lambda m: '\n' + re.sub(r'\n\s*\n', '\n', m.group(0)) + '\n', text, flags=re.S)

        html = md.render(text)

        html = re.sub(r'<colgroup>.*?</colgroup>', '', html, flags=re.S)

        def table(m):
            t = m.group(0)
            if 'header-column="true"' in t:
                t = re.sub(r'<tr>(\s*)<td([^>]*)>(.*?)</td>', r'<tr>\1<th\2>\3</th>', t, flags=re.S)
            if 'header-row="true"' in t:
                t = re.sub(r'<tr>(.*?)</tr>', lambda r: '<tr>' + r.group(1).replace('<td', '<th').replace('</td>', '</th>') + '</tr>', t, count=1, flags=re.S)
            t = re.sub(r'<table[^>]*>', '<table>', t)
            return f'<div class="table">{t}</div>'

        html = re.sub(r'<table\b.*?</table>', table, html, flags=re.S)
        for a, b in (('h3', 'h4'), ('h2', 'h3'), ('h1', 'h2')):
            html = re.sub(rf'<(/?){a}>', rf'<\1{b}>', html)
        html = re.sub(r'<pre><code class="language-([\w+-]+)">', r'<pre data-lang="\1"><code class="language-\1">', html)
        html = re.sub(r'<(td|th) color="(\w+?)_bg">', r'<\1 class="bg-\2">', html)
        html = re.sub(r'<span color="(\w+)_background">', r'<span class="bg-\1">', html)
        html = re.sub(r'<span color="(\w+)">', r'<span class="hl-\1">', html)
        html = re.sub(r'<a href="(https?://(?!app\.notion|www\.notion|notion\.so)[^"]*)">', r'<a href="\1" target="_blank" rel="noopener">', html)
        return html.strip()


MERMAID_PAGE = '''<!doctype html><html><body>
<script type="module">
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict', fontFamily: 'Noto Sans KR, sans-serif' });
window.draw = async (src, i) => (await mermaid.render('m' + i, src)).svg;
window.ready = true;
</script></body></html>'''


def render_mermaid(sources):
    """mermaid 원문들을 SVG 문자열로 그린다. 그리지 못하면 원문을 코드 블록으로 남긴다"""
    out = []
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        pg = b.new_page()
        pg.set_content(MERMAID_PAGE)
        pg.wait_for_function('window.ready === true', timeout=60000)
        for i, src in enumerate(sources):
            try:
                svg = pg.evaluate('([s, i]) => window.draw(s, i)', [src, i])
                svg = re.sub(r'\s(width)="100%"', '', svg, count=1)
                out.append(svg)
            except Exception as e:  # noqa: BLE001
                print(f'mermaid {i}번을 그리지 못했습니다: {e}')
                esc = src.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
                out.append(f'<pre data-lang="mermaid"><code>{esc}</code></pre>')
        b.close()
    return out


def main():
    course, src = sys.argv[1], pathlib.Path(sys.argv[2])
    cfg = COURSES[course]
    conv = Converter(course, src)
    videos = []
    for nid, slug in cfg['items']:
        found = list(src.glob(f'*{nid}.md'))
        if not found:
            raise SystemExit(f'원문이 없습니다: {nid}')
        text = found[0].read_text(encoding='utf8')
        title = re.match(r'<!-- title: (.*?) -->', text).group(1).strip()
        title = re.sub(r'<[^>]+>', '', title)
        videos.append({'no': '', 'slug': slug, 'title': title, 'key': '', 'tags': [], 'body': conv.convert(text), 'notionId': nid})
    if conv.mermaid:
        svgs = render_mermaid(conv.mermaid)
        for v in videos:
            v['body'] = re.sub(r'<div class="mermaid-fig" data-i="(\d+)"></div>', lambda m: f'<figure class="mermaid-fig">{svgs[int(m.group(1))]}</figure>', v['body'])
    data = {
        'title': cfg['title'],
        'chapters': [{'id': 'all', 'title': cfg['title'], 'short': cfg['title'], 'lead': '', 'before': '', 'after': '', 'videos': videos}],
        'glossary': None,
    }
    out = ROOT / 'app' / '(korean)' / 'learn' / '_content' / course
    out.mkdir(parents=True, exist_ok=True)
    (out / 'course.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf8')
    print(f'{course}: 페이지 {len(videos)}개, 그림 {len(conv.used)}개, mermaid {len(conv.mermaid)}개')


if __name__ == '__main__':
    main()
