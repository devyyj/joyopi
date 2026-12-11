'use client';

import { useEffect } from 'react';

/** 본문 소제목 구간(details.sec)을 한꺼번에 접고 펴는 버튼. 목차 링크·주소의 #으로 접힌 구간에 가면 그 구간을 연다.
 * 처음 여는 페이지는 첫 소제목만 열린 기본 상태다. 그 뒤로 펼치고 접은 상태는 탭 저장소(sessionStorage)에
 * 페이지별로 기억해, 다시 오거나 새로고침하거나 본문이 다시 그려져도(개발 중 문서 수정 등) 그대로 둔다 */

const sections = () => Array.from(document.querySelectorAll<HTMLDetailsElement>('.vbody details.sec'));
const secId = (d: HTMLDetailsElement) => d.querySelector('summary h4[id]')?.id ?? '';
const storeKey = () => `learn-open:${location.pathname}`;

function saveOpen() {
  const list = sections();
  if (!list.length) return;
  try {
    sessionStorage.setItem(storeKey(), JSON.stringify(list.filter((d) => d.open).map(secId)));
  } catch {}
}

// 개발 서버에서 문서를 고치면 내용이 바뀐 소제목을 펼친다. 바뀌기 전 본문을 소제목별로 기억해 비교한다
const isDev = process.env.NODE_ENV === 'development';
let lastBodies = new Map<string, string>();
let lastPath = '';
function snapshotBodies() {
  const map = new Map<string, string>();
  for (const d of sections()) map.set(secId(d), d.querySelector('.sec-body')?.innerHTML ?? '');
  return map;
}
function openChanged() {
  const now = snapshotBodies();
  // 다른 페이지로 옮겨 온 것이면 내용이 바뀐 것이 아니니 비교하지 않는다
  if (lastBodies.size && lastPath === location.pathname) {
    for (const d of sections()) {
      const id = secId(d);
      if (lastBodies.has(id) && lastBodies.get(id) !== now.get(id) && !d.open) d.open = true;
    }
  }
  lastBodies = snapshotBodies();
  lastPath = location.pathname;
}

function restoreOpen() {
  let saved: string[] | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(storeKey()) ?? 'null');
  } catch {}
  // 기억한 것이 없으면 지금 화면 상태를 그대로 기억해 둔다(이 코드가 늦게 들어와 클릭을 놓친 경우 포함)
  if (!Array.isArray(saved)) return saveOpen();
  const open = new Set(saved);
  for (const d of sections()) {
    const want = open.has(secId(d));
    if (d.open !== want) d.open = want;
  }
}

function openFor(hash: string) {
  if (!hash) return;
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  const box = el?.closest('details');
  if (box && !box.open) {
    box.open = true;
    el?.scrollIntoView();
  }
}

export default function SectionFoldButtons() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]');
      if (a) openFor(a.getAttribute('href') ?? '');
    };
    const onHash = () => openFor(location.hash);
    const onToggle = (e: Event) => {
      if ((e.target as HTMLElement).matches?.('.vbody details.sec')) saveOpen();
    };
    // 본문이 새로 그려지면(문서 수정 후 다시 렌더링) 기본값으로 돌아가니, 기억한 상태로 되돌린다
    const observer = new MutationObserver((records) => {
      const redrawn = records.some((r) =>
        Array.from(r.addedNodes).some(
          (n) => n instanceof Element && (n.matches('details.sec') || n.querySelector('details.sec')),
        ),
      );
      if (!redrawn) return;
      restoreOpen();
      if (isDev) openChanged();
    });
    restoreOpen();
    if (isDev) {
      lastBodies = snapshotBodies();
      lastPath = location.pathname;
    }
    openFor(location.hash);
    document.addEventListener('click', onClick, true);
    document.addEventListener('toggle', onToggle, true);
    window.addEventListener('hashchange', onHash);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('toggle', onToggle, true);
      window.removeEventListener('hashchange', onHash);
      observer.disconnect();
    };
  }, []);

  const btn = 'min-h-8 cursor-pointer rounded-full border border-border px-3 text-[13px] text-muted hover:border-foreground hover:text-foreground';
  return (
    <div className="flex gap-1.5">
      <button type="button" className={btn} onClick={() => sections().forEach((d) => (d.open = true))}>
        모두 펼치기
      </button>
      <button type="button" className={btn} onClick={() => sections().forEach((d) => (d.open = false))}>
        모두 접기
      </button>
    </div>
  );
}
