'use client';

import { useEffect } from 'react';

/** 본문 소제목 구간(details.sec)을 한꺼번에 접고 펴는 버튼. 목차 링크·주소의 #으로 접힌 구간에 가면 그 구간을 연다 */

const sections = () => Array.from(document.querySelectorAll<HTMLDetailsElement>('.vbody details.sec'));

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
    openFor(location.hash);
    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHash);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHash);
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
