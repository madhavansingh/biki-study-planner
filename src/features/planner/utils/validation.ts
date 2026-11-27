/**
 * Planner input validation (assessment p.1–3: R-CTRL-01..04, R-VAL-01..07).
 *
 * Pure functions: no React, no DOM, no machine clock. Inputs are typed `unknown` on purpose so a
 * programmatic caller cannot bypass a rule by passing an unexpected value. Every message says what
 * is wrong, why, and how to correct it.
 */
import { addDays, compareIsoDates, parseIsoDate } from '@/lib/calendarDate';
import { formatLongDate } from '@/lib/format';
import type { IsoDate } from '@/types/common';

import { DAILY_MINUTES, SUBJECTS } from '../constants';
import type { PlannerInput, Subject } from '../types/planner';
import type { ConfigurationDraft, ConfigurationErrors } from '../types/view';

/** A draft whose values have not been checked yet (e.g. from state, storage or a test). */
export type PlannerDraftCandidate = { readonly [K in keyof ConfigurationDraft]: unknown };

export type PlannerValidationResult =
  | { readonly ok: true; readonly value: PlannerInput }
  | { readonly ok: false; readonly errors: ConfigurationErrors };

const WHOLE_NUMBER_PATTERN = /^\d+$/;
const SUBJECT_LIST = SUBJECTS.join(', ').replace(/, ([^,]*)$/, ' or $1');

// ---------------------------------------------------------------------------------------------
// Exam date
// ---------------------------------------------------------------------------------------------

export function validateExamDate(value: unknown, demoDate: IsoDate): string | null {
  const earliest = formatLongDate(addDays(demoDate, 1));

  if (typeof value !== 'string' || value.trim() === '') {
    return `Exam date is required so the plan knows how many days you have. Choose ${earliest} or later.`;
  }
  const examDate = parseIsoDate(value);
  if (!examDate) {
    return `"${value}" is not a real calendar date. Pick a date from the calendar (${earliest} or later).`;
  }
  const comparison = compareIsoDates(examDate, demoDate);
  if (comparison === 0) {
    return `Your exam can't be today (${formatLongDate(demoDate)}) because there would be no days left to study. Choose ${earliest} or later.`;
  }
  if (comparison < 0) {
    return `${formatLongDate(examDate)} is before today (${formatLongDate(demoDate)}), so there is no time to plan for it. Choose ${earliest} or later.`;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// Daily study time
// ---------------------------------------------------------------------------------------------

/** Whole minutes from a number or digit-only string; `null` for anything else. */
export function parseDailyMinutes(value: unknown): number | null {
  if (typeof value === 'number') return Number.isInteger(value) && value >= 0 ? value : null;
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return WHOLE_NUMBER_PATTERN.test(trimmed) ? Number(trimmed) : null;
}

function isBlank(value: unknown): boolean {
  return (
    value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
  );
}

export function validateDailyMinutes(value: unknown): string | null {
  const { min, max, step } = DAILY_MINUTES;

  if (isBlank(value)) {
    return `Daily study time is required. Enter how many minutes you can study each day, from ${String(min)} to ${String(max)}.`;
  }
  const minutes = parseDailyMinutes(value);
  if (minutes === null) {
    return `Daily study time must be a whole number of minutes. Enter a value such as 45, 60 or 90.`;
  }
  if (minutes < min) {
    return `${String(minutes)} minutes is below the ${String(min)}-minute minimum, which is too short for a study session. Enter at least ${String(min)} minutes.`;
  }
  if (minutes > max) {
    return `${String(minutes)} minutes is above the ${String(max)}-minute (4-hour) daily maximum. Enter ${String(max)} minutes or less.`;
  }
  if (minutes % step !== 0) {
    const lower = Math.max(min, minutes - (minutes % step));
    const upper = Math.min(max, lower + step);
    return `${String(minutes)} minutes doesn't fit the plan's ${String(step)}-minute steps. Choose ${String(lower)} or ${String(upper)} minutes.`;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// Subjects
// ---------------------------------------------------------------------------------------------

function isSubject(value: unknown): value is Subject {
  return typeof value === 'string' && (SUBJECTS as readonly string[]).includes(value);
}

export function validateSubjects(value: unknown): string | null {
  if (!Array.isArray(value) || value.length === 0) {
    return `Choose at least one subject so there is something to schedule. Select ${SUBJECT_LIST}.`;
  }
  const items: readonly unknown[] = value;
  // findIndex (not find) so an `undefined` entry is still reported as unsupported.
  const unsupportedIndex = items.findIndex((item) => !isSubject(item));
  if (unsupportedIndex !== -1) {
    return `"${String(items[unsupportedIndex])}" is not a supported subject. Choose from ${SUBJECT_LIST}.`;
  }
  const duplicateIndex = items.findIndex((item, index) => items.indexOf(item) !== index);
  if (duplicateIndex !== -1) {
    return `${String(items[duplicateIndex])} is selected more than once. Select each subject only once.`;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// Replanning switch
// ---------------------------------------------------------------------------------------------

export function validateAdjustWhenBehind(value: unknown): string | null {
  return typeof value === 'boolean'
    ? null
    : 'The "Adjust future sessions when I fall behind" setting must be switched on or off. Use the switch to choose.';
}

// ---------------------------------------------------------------------------------------------
// Whole form
// ---------------------------------------------------------------------------------------------

/** Validates every field and, only if all pass, returns a normalised `PlannerInput`. */
export function validatePlannerDraft(
  draft: PlannerDraftCandidate,
  demoDate: IsoDate,
): PlannerValidationResult {
  const entries = [
    ['examDate', validateExamDate(draft.examDate, demoDate)],
    ['dailyMinutes', validateDailyMinutes(draft.dailyMinutes)],
    ['subjects', validateSubjects(draft.subjects)],
    ['adjustWhenBehind', validateAdjustWhenBehind(draft.adjustWhenBehind)],
  ] as const;
  const errors: ConfigurationErrors = Object.fromEntries(
    entries.filter(
      (entry): entry is (typeof entries)[number] & [string, string] => entry[1] !== null,
    ),
  );

  const examDate = parseIsoDate(draft.examDate);
  const dailyMinutes = parseDailyMinutes(draft.dailyMinutes);
  const subjects = Array.isArray(draft.subjects) ? draft.subjects.filter(isSubject) : [];

  if (
    Object.keys(errors).length > 0 ||
    examDate === null ||
    dailyMinutes === null ||
    typeof draft.adjustWhenBehind !== 'boolean'
  ) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      examDate,
      dailyMinutes,
      // Canonical order keeps equal selections equal, whatever order they were clicked in.
      subjects: SUBJECTS.filter((subject) => subjects.includes(subject)),
      adjustWhenBehind: draft.adjustWhenBehind,
    },
  };
}
