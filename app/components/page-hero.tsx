import type { CSSProperties, ReactNode } from 'react';

interface PageHeroProps {
  /** 제목 위 터미널 명령 모양 머리글(예: `ls apps`). 끝에 커서 `_`가 붙는다 */
  prompt: string;
  title: ReactNode;
  lead?: ReactNode;
  /** 오른쪽(넓은 화면)·아래(좁은 화면)에 두는 장부 숫자 등 */
  aside?: ReactNode;
  children?: ReactNode;
}

/**
 * 하위 페이지 맨 위의 검은 둥근 칸. 홈 인사 칸과 같은 모양·모션(2026-11-29 개편):
 * 머리글이 터미널처럼 타이핑되고(장식, 낭독 안 함), 스크롤로 화면을 나갈 때 살짝 물러난다.
 */
export default function PageHero({ prompt, title, lead, aside, children }: PageHeroProps) {
  const text = `> ${prompt}_`;
  return (
    <section className="m-hero flex flex-wrap items-end justify-between gap-x-10 gap-y-6 rounded-[28px] bg-[#EADFC8] p-6 text-[#1B1B1B] ring-1 ring-[#DDD0B4] sm:p-9 lg:px-11 lg:py-10 dark:bg-[#221F1B] dark:text-[#F5F2EA] dark:ring-white/10">
      <div className="min-w-0 flex-[999_1_420px]">
        <p aria-hidden="true" className="font-brand text-[15px] font-extrabold text-[#B23C0A] dark:text-[#FF8A3D]">
          <span className="m-type" style={{ '--type-ch': text.length } as CSSProperties}>
            {text}
          </span>
        </p>
        <h1 className="mt-3 font-display text-[34px] leading-[1.15] sm:text-[46px]">{title}</h1>
        {lead ? <div className="mt-3 max-w-[640px] text-base leading-relaxed text-[#4A4438] dark:text-[#DDD6C8] sm:text-[17px]">{lead}</div> : null}
        {children}
      </div>
      {aside}
    </section>
  );
}
