'use client';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { TOC_KEY } from './toc-key';

/** 넓은 화면 왼쪽 목차 접기·펼치기. 상태는 <html data-lecture-toc>와 localStorage에 둔다(페이지를 옮겨도 유지) */

function setClosed(closed: boolean) {
  const el = document.documentElement;
  if (closed) el.dataset.lectureToc = 'closed';
  else delete el.dataset.lectureToc;
  try {
    localStorage.setItem(TOC_KEY, closed ? 'closed' : 'open');
  } catch {
    // 저장소를 못 쓰면 이 페이지에서만 적용한다
  }
}

export function TocCloseButton() {
  return (
    <button
      type="button"
      onClick={() => setClosed(true)}
      aria-label="목차 접기"
      title="목차 접기"
      className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
    >
      <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}

export function TocOpenButton() {
  return (
    <button
      type="button"
      onClick={() => setClosed(false)}
      aria-label="목차 펼치기"
      title="목차 펼치기"
      className="grid w-full place-items-center py-3 text-muted-foreground hover:text-foreground"
    >
      <PanelLeftOpen aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}
