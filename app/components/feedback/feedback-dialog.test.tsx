import { beforeAll, describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FeedbackButton from './feedback-dialog';

describe('FeedbackButton (의견 보내기)', () => {
  // 창은 동적 import라 전체 실행 중에는 첫 로딩이 느릴 수 있다. 모듈을 미리 받아 둔다
  beforeAll(async () => {
    await import('./feedback-panel');
  });

  it('처음에는 창을 불러오지 않고, 누르면 창이 열린다 (2026-11-30 지연 로딩)', async () => {
    render(
      <FeedbackButton lang="ko" apps={[{ app: 'agirok', name: '아기록' }]}>
        의견 보내기
      </FeedbackButton>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '의견 보내기' }));
    expect(await screen.findByRole('dialog', { name: '의견 보내기' }, { timeout: 5000 })).toBeInTheDocument();
    // 대상은 「사이트 / 앱 / 강의」 묶음으로 고른다(앱이 하나면 「앱」을 누르면 바로 그 앱)
    const appsGroup = screen.getByRole('button', { name: '앱' });
    fireEvent.click(appsGroup);
    expect(appsGroup).toHaveAttribute('aria-pressed', 'true');
  });

  it('닫았다 다시 열어도 쓰던 글이 남아 있다', async () => {
    render(
      <FeedbackButton lang="ko" apps={[]}>
        의견 보내기
      </FeedbackButton>,
    );
    fireEvent.click(screen.getByRole('button', { name: '의견 보내기' }));
    fireEvent.change(await screen.findByLabelText('내용', {}, { timeout: 5000 }), { target: { value: '다크 모드 좋아요' } });
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '의견 보내기' }));
    expect(await screen.findByLabelText('내용', {}, { timeout: 5000 })).toHaveValue('다크 모드 좋아요');
  });
});
