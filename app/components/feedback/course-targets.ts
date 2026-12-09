import type { FeedbackApp } from '@/utils/feedback/handle-feedback';

/** 의견 보내기 창에서 고를 강의(강의 자료는 한국어뿐이라 한국어 창에만 보인다). 키는 FEEDBACK_APPS와 같다 */
export const COURSE_TARGETS: { app: FeedbackApp; name: string }[] = [
  { app: 'course-system-design', name: '시스템 디자인' },
  { app: 'course-distributed-transaction', name: '분산 트랜잭션' },
  { app: 'course-race-condition', name: '동시성' },
];

/** 강의 slug → 의견 대상 키(없으면 null) */
export const courseTarget = (slug: string): FeedbackApp | null =>
  COURSE_TARGETS.find((c) => c.app === `course-${slug}`)?.app ?? null;
