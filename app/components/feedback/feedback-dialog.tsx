'use client';

import dynamic from 'next/dynamic';
import { useState, type ReactNode } from 'react';
import type { Lang } from '@/app/_i18n/config';
import type { FeedbackApp } from '@/utils/feedback/handle-feedback';

export interface FeedbackTarget {
  app: FeedbackApp;
  name: string;
}

interface FeedbackButtonProps {
  lang: Lang;
  /** 고를 수 있는 앱(사이트 전체는 맨 앞에 자동으로 붙는다) */
  apps: FeedbackTarget[];
  /** 창을 열 때 미리 골라 둘 대상(강의 페이지에서는 그 강의). 없으면 사이트 전체 */
  initial?: FeedbackApp | null;
  className?: string;
  children: ReactNode;
}

// 창(대화상자·폼)은 모든 페이지 헤더에 버튼이 있어도 처음 누를 때만 불러온다(2026-11-30, 첫 로딩 JS 줄이기).
// 마우스를 올리거나 포커스하면 미리 받아 두어, 누르면 바로 열린다.
const loadPanel = () => import('./feedback-panel');
const FeedbackPanel = dynamic(loadPanel, { ssr: false });

/** 「의견 보내기」 버튼. 누르면 의견 창(feedback-panel.tsx)을 연다 */
export default function FeedbackButton({ lang, apps, initial, className, children }: FeedbackButtonProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={className}
        onPointerEnter={() => void loadPanel()}
        onFocus={() => void loadPanel()}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
      >
        {children}
      </button>
      {mounted ? <FeedbackPanel lang={lang} apps={apps} initial={initial ?? null} open={open} onOpenChange={setOpen} /> : null}
    </>
  );
}
