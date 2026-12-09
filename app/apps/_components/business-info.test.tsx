import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import BusinessInfo from './business-info';
import { BUSINESS_INFO } from '../_lib/business-info';

describe('BusinessInfo (사업자 정보)', () => {
  it('상호·대표자·사업자등록번호·신고번호·이메일을 표시한다', () => {
    render(<BusinessInfo />);
    expect(screen.getByText('조요피(JOYOPI)')).toBeInTheDocument();
    expect(screen.getByText('조영용')).toBeInTheDocument();
    expect(screen.getByText('180-21-02731')).toBeInTheDocument();
    expect(screen.getByText('제 2026-용인처인-02193 호')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'hello@joyopi.com' })).toHaveAttribute(
      'href',
      'mailto:hello@joyopi.com',
    );
  });

  it('주소·전화는 어느 언어에서도 싣지 않는다(법정 표시 의무 없음, 2026-12-09)', () => {
    for (const lang of ['ko', 'en', 'ja'] as const) {
      const { container, unmount } = render(<BusinessInfo lang={lang} />);
      const text = container.textContent ?? '';
      for (const word of ['주소', '전화', 'Address', 'Phone', '住所', '電話', '낙은로', 'Nageun', '010-']) {
        expect(text).not.toContain(word);
      }
      unmount();
    }
  });

  it('신고번호가 없으면 줄 자체를 숨긴다', () => {
    render(<BusinessInfo info={{ ...BUSINESS_INFO, mailOrderNumber: null }} />);
    expect(screen.queryByText('통신판매업 신고번호')).not.toBeInTheDocument();
  });

  it('영어·일본어는 항목 이름을 그 언어로, 상호·대표자는 영문 표기로 보여 준다', () => {
    const { unmount } = render(<BusinessInfo lang="en" />);
    expect(screen.getByText('Business registration no.')).toBeInTheDocument();
    expect(screen.getByText('JOYOPI')).toBeInTheDocument();
    expect(screen.getByText('JO YOUNGYONG')).toBeInTheDocument();
    expect(screen.queryByText('조영용')).not.toBeInTheDocument();
    unmount();

    render(<BusinessInfo lang="ja" />);
    expect(screen.getByText('事業者登録番号')).toBeInTheDocument();
  });
});
