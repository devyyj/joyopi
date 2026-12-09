'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import type { SiteLink } from './site-links';
import { NewWindowIcon } from './external-link';

const startsAt = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);
const isActive = (pathname: string, item: SiteLink) => startsAt(pathname, item.href);

/** 헤더의 대표 메뉴. 넓은 화면에서는 가로로 늘어놓고, 좁은 화면에서는 버튼으로 펼친다. */
interface SiteNavProps {
  items: SiteLink[];
  labels: { mainMenu: string; mobileMenu: string; openMenu: string; closeMenu: string; newWindow: string };
}

export default function SiteNav({ items, labels }: SiteNavProps) {
  const pathname = usePathname() ?? '/';
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <nav aria-label={labels.mainMenu} className="hidden lg:flex items-center gap-1">
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              hrefLang={item.hrefLang}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              aria-current={active ? 'page' : undefined}
              className={`nav-link inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[15px] transition-colors hover:bg-secondary ${active ? 'font-bold text-foreground' : 'text-foreground/75 hover:text-foreground'}`}
            >
              {/* 지금 있는 메뉴는 주황 점으로 표시한다(글자색만 바꾸면 대비가 모자라서) */}
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-primary' : 'hidden'}`} />
              {item.label}
              {item.external ? (
                <>
                  <NewWindowIcon className="ml-1.5 h-[0.8em] w-[0.8em]" />
                  <span className="sr-only">{labels.newWindow}</span>
                </>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? labels.closeMenu : labels.openMenu}
        aria-expanded={isOpen}
        className="lg:hidden order-last flex items-center justify-center w-11 h-11 rounded-full bg-card text-foreground hover:bg-secondary cursor-pointer"
      >
        {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </button>

      {isOpen && (
        <nav
          aria-label={labels.mobileMenu}
          className="lg:hidden absolute left-0 right-0 top-16 border-b border-border bg-background shadow-lg"
        >
          <ul className="mx-auto max-w-[1160px] px-4 py-2">
            {items.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    hrefLang={item.hrefLang}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    onClick={() => setIsOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className="flex min-h-12 items-center gap-2 border-b border-border text-[15px] font-bold text-foreground last:border-b-0"
                  >
                    <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-primary' : 'bg-transparent'}`} />
                    {item.label}
                    {item.external ? (
                      <>
                        <NewWindowIcon className="ml-1.5 h-[0.8em] w-[0.8em]" />
                        <span className="sr-only">{labels.newWindow}</span>
                      </>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
