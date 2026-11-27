import type { Subject } from './types/planner';

/** Fixed values stated by the assessment. Source page in each comment. */
export const SUBJECTS: readonly Subject[] = ['Mathematics', 'Science', 'English', 'History']; // p.1

export const DAILY_MINUTES = { min: 30, max: 240, step: 15 } as const; // p.1

export const PLAN_LIMITS = { maxStudyDays: 7, maxSessions: 12 } as const; // p.1

export const DEFAULT_DEMO_DATE = '2026-12-07'; // p.2

export const DISPLAY_TIME_ZONE = 'Asia/Kolkata'; // p.2

export const REPLANNING_SWITCH_LABEL = 'Adjust future sessions when I fall behind'; // p.1

/** Visible explanation under the switch; changes with its true/false value. */
export const REPLANNING_DESCRIPTION = {
  on: 'On: if you fall behind, your future sessions may be adjusted to fit the time you have left.',
  off: 'Off: your original schedule for future sessions stays unchanged, even if you fall behind.',
} as const;
