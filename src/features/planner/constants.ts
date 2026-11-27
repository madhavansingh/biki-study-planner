import type { Subject } from './types/planner';

/** Fixed values stated by the assessment. Source page in each comment. */
export const SUBJECTS: readonly Subject[] = ['Mathematics', 'Science', 'English', 'History']; // p.1

export const DAILY_MINUTES = { min: 30, max: 240, step: 15 } as const; // p.1

export const PLAN_LIMITS = { maxStudyDays: 7, maxSessions: 12 } as const; // p.1

export const DEFAULT_DEMO_DATE = '2026-12-07'; // p.2

export const DISPLAY_TIME_ZONE = 'Asia/Kolkata'; // p.2

export const REPLANNING_SWITCH_LABEL = 'Adjust future sessions when I fall behind'; // p.1
