/**
 * Plan rules that a schema-valid response must still satisfy (assessment p.3, R-PLAN-01..06).
 * A 200 response is not proof of a usable plan (p.4): any issue makes the adapter reject it.
 * Nothing is filtered or repaired; the whole plan is rejected so the last confirmed plan stays.
 */
import { PLAN_LIMITS } from '@/features/planner/constants';
import type { PlannerInput, StudyPlan, StudySession } from '@/features/planner/types/planner';
import { compareIsoDates } from '@/lib/calendarDate';
import { istDateOf, istMidnightMs, minutesBetween } from '@/lib/istTime';
import { stableStringify } from '@/lib/stableStringify';

import type { PlanIssue } from './types';

type Check = (plan: StudyPlan) => readonly PlanIssue[];

const checkLimits: Check = (plan) => [
  ...(plan.studyDays.length > PLAN_LIMITS.maxStudyDays
    ? [
        issue(
          'tooManyStudyDays',
          `The plan has ${String(plan.studyDays.length)} study days; the limit is ${String(PLAN_LIMITS.maxStudyDays)}.`,
        ),
      ]
    : []),
  ...(plan.sessions.length > PLAN_LIMITS.maxSessions
    ? [
        issue(
          'tooManySessions',
          `The plan has ${String(plan.sessions.length)} sessions; the limit is ${String(PLAN_LIMITS.maxSessions)}.`,
        ),
      ]
    : []),
];

const checkUniqueIds: Check = (plan) => {
  const seen = new Set<string>();
  return plan.sessions.flatMap((s) => {
    if (seen.has(s.id))
      return [issue('duplicateSessionId', `Session id "${s.id}" appears more than once.`, s)];
    seen.add(s.id);
    return [];
  });
};

const checkTimes: Check = (plan) =>
  plan.sessions.flatMap((s) => {
    const span = minutesBetween(s.startsAt, s.endsAt);
    if (span <= 0)
      return [issue('invalidTimestamp', `Session "${s.title}" ends before it starts.`, s)];
    if (span !== s.durationMinutes) {
      return [
        issue(
          'durationMismatch',
          `Session "${s.title}" declares ${String(s.durationMinutes)} min but its times span ${String(span)} min.`,
          s,
        ),
      ];
    }
    return [];
  });

const checkWindow: Check = (plan) => {
  const examStartMs = istMidnightMs(plan.input.examDate);
  const days = new Set<string>(plan.studyDays);
  const sorted = plan.studyDays.every(
    (day, i, all) => i === 0 || compareIsoDates(all[i - 1] ?? day, day) < 0,
  );
  const dayIssues = [
    ...(sorted ? [] : [issue('outOfWindow', 'Study days must be unique and in date order.')]),
    ...plan.studyDays
      .filter((day) => compareIsoDates(day, plan.input.examDate) >= 0)
      .map((day) =>
        issue(
          'outOfWindow',
          `Study day ${day} is not before the exam date ${plan.input.examDate}.`,
        ),
      ),
  ];
  const sessionIssues = plan.sessions.flatMap((s) => {
    if (Date.parse(s.endsAt) > examStartMs) {
      return [issue('outOfWindow', `Session "${s.title}" ends on or after the exam date.`, s)];
    }
    if (!days.has(istDateOf(s.startsAt)) || istDateOf(s.startsAt) !== istDateOf(s.endsAt)) {
      return [issue('outOfWindow', `Session "${s.title}" is not within a listed study day.`, s)];
    }
    return [];
  });
  return [...dayIssues, ...sessionIssues];
};

const checkSubjects: Check = (plan) =>
  plan.sessions
    .filter((s) => !plan.input.subjects.includes(s.subject))
    .map((s) =>
      issue('unselectedSubject', `${s.subject} was not one of the selected subjects.`, s),
    );

function sessionsByDay(
  sessions: readonly StudySession[],
): ReadonlyMap<string, readonly StudySession[]> {
  return sessions.reduce((map, s) => {
    const day = istDateOf(s.startsAt);
    return new Map(map).set(day, [...(map.get(day) ?? []), s]);
  }, new Map<string, readonly StudySession[]>());
}

const checkOverlapAndCapacity: Check = (plan) =>
  [...sessionsByDay(plan.sessions)].flatMap(([day, sessions]) => {
    const ordered = [...sessions].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
    const overlaps = ordered.slice(1).flatMap((s, i) => {
      const previous = ordered[i];
      return previous && Date.parse(s.startsAt) < Date.parse(previous.endsAt)
        ? [issue('overlappingSessions', `"${s.title}" overlaps "${previous.title}" on ${day}.`, s)]
        : [];
    });
    const total = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const capacity =
      total > plan.input.dailyMinutes
        ? [
            issue(
              'overCapacity',
              `${day} has ${String(total)} min planned, more than your ${String(plan.input.dailyMinutes)} min daily limit.`,
            ),
          ]
        : [];
    return [...overlaps, ...capacity];
  });

const checkSchedule: Check = (plan) => {
  const expectedMode = plan.input.adjustWhenBehind ? 'adjustable' : 'fixed';
  const modeOk =
    plan.replanning.enabled === plan.input.adjustWhenBehind &&
    plan.replanning.mode === expectedMode;
  const stray = expectedMode === 'fixed' ? plan.sessions.filter((s) => s.kind === 'catchUp') : [];
  return [
    ...(modeOk
      ? []
      : [
          issue(
            'scheduleMismatch',
            'The schedule mode does not match the "Adjust future sessions" setting.',
          ),
        ]),
    ...stray.map((s) =>
      issue(
        'scheduleMismatch',
        `A fixed schedule cannot contain catch-up session "${s.title}".`,
        s,
      ),
    ),
  ];
};

const CHECKS: readonly Check[] = [
  checkLimits,
  checkUniqueIds,
  checkTimes,
  checkWindow,
  checkSubjects,
  checkOverlapAndCapacity,
  checkSchedule,
];

/** Every rule violation in the plan; an empty list means the plan is usable. */
export function checkPlanIntegrity(plan: StudyPlan): readonly PlanIssue[] {
  return CHECKS.flatMap((check) => check(plan));
}

/** A generated plan must echo exactly the input that was requested. */
export function checkPlanMatchesRequest(
  plan: StudyPlan,
  input: PlannerInput,
): readonly PlanIssue[] {
  return stableStringify(plan.input) === stableStringify(input)
    ? []
    : [
        issue(
          'inputMismatch',
          'The plan was built for different settings than the ones you submitted.',
        ),
      ];
}

function issue(code: PlanIssue['code'], message: string, session?: StudySession): PlanIssue {
  return session ? { code, message, sessionId: session.id } : { code, message };
}
