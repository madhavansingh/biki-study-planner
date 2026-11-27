/**
 * Persistent form draft (assessment p.5, SM-15a).
 *
 * Stores the learner's raw configuration values so they survive a browser reload.
 * Key: `biki.planner.form.v1`. Injectable storage for testability.
 * Zod-validated on read; any corrupt or version-mismatched data is silently discarded.
 *
 * Intentionally separate from `confirmedPlanStorage`; the two concerns evolve independently.
 */
import { z } from 'zod';

import type { ConfigurationDraft } from '../types/view';

export const FORM_STORAGE_KEY = 'biki.planner.form.v1';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): Store | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** The shape written to storage.  Bump version when the schema changes. */
const SCHEMA_VERSION = 1 as const;

const persistedDraftSchema = z.object({
  version: z.literal(SCHEMA_VERSION),
  examDate: z.string(),
  dailyMinutes: z.string(),
  subjects: z.array(z.enum(['Mathematics', 'Science', 'English', 'History'])),
  adjustWhenBehind: z.boolean(),
});

type PersistedDraft = z.infer<typeof persistedDraftSchema>;

function toPersisted(draft: ConfigurationDraft): PersistedDraft {
  return {
    version: SCHEMA_VERSION,
    examDate: draft.examDate,
    dailyMinutes: draft.dailyMinutes,
    subjects: [...draft.subjects],
    adjustWhenBehind: draft.adjustWhenBehind,
  };
}

function fromPersisted(p: PersistedDraft): ConfigurationDraft {
  return {
    examDate: p.examDate,
    dailyMinutes: p.dailyMinutes,
    subjects: p.subjects,
    adjustWhenBehind: p.adjustWhenBehind,
  };
}

export type FormDraftReadResult =
  | { readonly status: 'ok'; readonly draft: ConfigurationDraft }
  | { readonly status: 'empty' }
  | { readonly status: 'corrupt' };

/**
 * Reads the persisted draft and reports whether it was missing or corrupt (SM-15c).
 * Corrupt data is cleared so the learner only sees the recovery notice once. Never throws.
 */
export function readFormDraftWithStatus(
  storage: Store | null = defaultStorage(),
): FormDraftReadResult {
  try {
    const raw = storage?.getItem(FORM_STORAGE_KEY) ?? null;
    if (raw === null) return { status: 'empty' };
    const parsed = persistedDraftSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return { status: 'ok', draft: fromPersisted(parsed.data) };
    clearFormDraft(storage);
    return { status: 'corrupt' };
  } catch {
    clearFormDraft(storage);
    return { status: 'corrupt' };
  }
}

/**
 * Returns the persisted draft, or null if storage is unavailable, empty, or the stored data
 * fails Zod validation.  Never throws.
 */
export function readFormDraft(storage: Store | null = defaultStorage()): ConfigurationDraft | null {
  const result = readFormDraftWithStatus(storage);
  return result.status === 'ok' ? result.draft : null;
}

/** Writes the current draft to storage.  Never throws. */
export function writeFormDraft(
  draft: ConfigurationDraft,
  storage: Store | null = defaultStorage(),
): void {
  try {
    storage?.setItem(FORM_STORAGE_KEY, JSON.stringify(toPersisted(draft)));
  } catch (error: unknown) {
    console.warn('[planner] Could not persist form draft.', error);
  }
}

/** Clears the persisted draft.  Never throws. */
export function clearFormDraft(storage: Store | null = defaultStorage()): void {
  try {
    storage?.removeItem(FORM_STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}
