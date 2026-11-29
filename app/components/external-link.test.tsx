import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ExternalLink from './external-link';

describe('ExternalLink (사이트 밖 링크)', () => {
  it('웹 주소는 새 창으로 열고, 아이콘과 「(새 창에서 열려요)」를 붙인다', () => {
    render(
      <ExternalLink href="https://apps.apple.com/kr/app/id1" lang="ko">
        받으러 가기
      </ExternalLink>,
    );
    const link = screen.getByRole('link', { name: '받으러 가기(새 창에서 열려요)' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.querySelector('svg')).not.toBeNull();
  });

  it('메일 주소도 앱 밖(메일 앱)이 열리므로 아이콘과 안내를 붙이되, 새 탭으로 열지는 않는다 (business/apps/common.md 9장)', () => {
    render(
      <ExternalLink href="mailto:hello@joyopi.com" lang="ko">
        hello@joyopi.com
      </ExternalLink>,
    );
    const link = screen.getByRole('link', { name: 'hello@joyopi.com(새 창에서 열려요)' });
    expect(link).not.toHaveAttribute('target');
    expect(link.querySelector('svg')).not.toBeNull();
  });
});
