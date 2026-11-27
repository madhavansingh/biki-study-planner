/**
 * Runtime schemas for everything that crosses the API boundary (assessment p.5, R-API-05).
 * TypeScript types are not trusted for external data: responses are parsed here first, then
 * checked for plan rules in `planIntegrity.ts`. Schema outputs are the domain types.
 */
import { z } from 'zod';

import { DAILY_MINUTES, PLAN_LIMITS } from '@/features/planner/constants';
import type {
  PlannerInput,
  SessionCompletionResult,
  StudyPlan,
  StudySession,
} from '@/features/planner/types/planner';
import { toIsoDate } from '@/lib/calendarDate';
import { isIsoDateTimeWithOffset } from '@/lib/brands';
import type { IsoDateTime } from '@/types/common';

import { asPlanId, asSessionId, isValidId } from './ids';

const SUBJECT_VALUES = ['Mathematics', 'Science', 'English', 'History'] as const;

const isoDate = z.iso.date().transform(toIsoDate);
const isoDateTime = z
  .string()
  .refine(isIsoDateTimeWithOffset, 'Expected an ISO 8601 date-time with an explicit offset')
  .transform((value): IsoDateTime => value);
const planId = z.string().refine(isValidId, 'Invalid plan id').transform(asPlanId);
const sessionId = z.string().refine(isValidId, 'Invalid session id').transform(asSessionId);

export const plannerInputSchema = z.object({
  examDate: isoDate,
  dailyMinutes: z
    .number()
    .int()
    .min(DAILY_MINUTES.min)
    .max(DAILY_MINUTES.max)
    .multipleOf(DAILY_MINUTES.step),
  subjects: z
    .array(z.enum(SUBJECT_VALUES))
    .min(1)
    .refine((items) => new Set(items).size === items.length, 'Subjects must be unique'),
  adjustWhenBehind: z.boolean(),
}) satisfies z.ZodType<PlannerInput>;

export const studySessionSchema = z.object({
  id: sessionId,
  subject: z.enum(SUBJECT_VALUES),
  kind: z.enum(['study', 'catchUp']),
  title: z.string().trim().min(1).max(120),
  objective: z.string().trim().min(1).max(400),
  startsAt: isoDateTime,
  endsAt: isoDateTime,
  durationMinutes: z.number().int().positive(),
  completed: z.boolean(),
  version: z.number().int().min(1),
}) satisfies z.ZodType<StudySession>;

export const studyPlanSchema = z.object({
  planId,
  version: z.number().int().min(1),
  input: plannerInputSchema,
  generatedAt: isoDateTime,
  studyDays: z.array(isoDate).max(PLAN_LIMITS.maxStudyDays),
  sessions: z.array(studySessionSchema).max(PLAN_LIMITS.maxSessions),
  replanning: z.object({
    enabled: z.boolean(),
    mode: z.enum(['adjustable', 'fixed']),
    note: z.string().trim().min(1).max(400),
  }),
}) satisfies z.ZodType<StudyPlan>;

export const sessionCompletionResultSchema = z.object({
  planId,
  session: studySessionSchema,
  planVersion: z.number().int().min(1),
}) satisfies z.ZodType<SessionCompletionResult>;

/** Error body the backend sends with non-2xx statuses. */
export const errorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string().optional(),
    reason: z.enum(['operationPayloadMismatch', 'versionMismatch']).optional(),
  }),
});

/** Human-readable, bounded list of schema problems for `invalidResponse` errors. */
export function describeSchemaIssues(error: z.ZodError): readonly string[] {
  return error.issues.slice(0, 5).map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join('.') : '(root)';
    return `${path}: ${issue.message}`;
  });
}
