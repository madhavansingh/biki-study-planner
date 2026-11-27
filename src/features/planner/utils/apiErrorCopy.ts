import type { ApiError } from '@/services/api/types';

export interface ErrorCopy {
  /** What happened, in plain words. */
  readonly title: string;
  /** Why, and what it means for this request. */
  readonly message: string;
  /** Whether the learner's existing work is safe. */
  readonly safety: string;
}

/**
 * Learner-facing explanation of a failed plan request. No status codes, stack traces or server
 * details; the recovery controls (retry, countdown, bound) are rendered by `PlanRecoveryPanel`.
 */
export function describePlanError(
  error: ApiError,
  during: 'generate' | 'restore',
  hasPreviousPlan: boolean,
): ErrorCopy {
  const safety =
    during === 'restore'
      ? 'Nothing has been changed or deleted on this device.'
      : hasPreviousPlan
        ? 'Your previous plan and your settings are unchanged.'
        : 'Your settings are kept. No plan was created.';

  if (during === 'restore') {
    return error.kind === 'notFound'
      ? {
          title: 'Your saved plan is no longer available',
          message: 'It may have been reset. Generate a new plan to continue.',
          safety,
        }
      : {
          title: 'We couldn’t load your saved plan',
          message: restoreReason(error),
          safety,
        };
  }

  switch (error.kind) {
    case 'timeout':
      return {
        title: 'The planner took too long to respond',
        message: 'We stopped waiting after 8 seconds. Retrying sends the same request again.',
        safety,
      };
    case 'offline':
      return {
        title: 'You appear to be offline',
        message: 'The request could not reach the planner. Check your connection.',
        safety,
      };
    case 'unavailable':
      return {
        title: 'The planner is temporarily unavailable',
        message: 'This is usually brief. You can retry in a moment.',
        safety,
      };
    case 'rateLimited':
      return {
        title: 'Too many requests',
        message: `The planner asked us to wait ${String(error.retryAfterSeconds)} seconds before trying again.`,
        safety,
      };
    case 'invalidResponse':
      return {
        title: 'We received an unusable plan',
        message:
          'The response was incomplete or badly formed, so we didn’t use it. Retrying straight away is unlikely to help.',
        safety,
      };
    case 'infeasiblePlan':
      return {
        title: 'The returned plan broke the planning rules',
        message: `${error.issues[0]?.message ?? 'It did not pass our checks.'} We didn’t use it.`,
        safety,
      };
    case 'conflict':
      return {
        title: 'This request clashed with an earlier one',
        message:
          'The request id had already been used for different settings, so nothing was changed. You can send it as a new request.',
        safety,
      };
    case 'notFound':
      return {
        title: 'The planner couldn’t find that request',
        message: 'Generate the plan again to continue.',
        safety,
      };
    case 'aborted':
      return { title: 'The request was cancelled', message: 'Nothing was sent.', safety };
    case 'unknown':
      return {
        title: 'The request failed unexpectedly',
        message: 'We couldn’t tell what went wrong. You can retry a limited number of times.',
        safety,
      };
  }
}

function restoreReason(error: ApiError): string {
  switch (error.kind) {
    case 'offline':
      return 'You appear to be offline. Reconnect, then retry.';
    case 'timeout':
    case 'unavailable':
    case 'rateLimited':
    case 'unknown':
      return 'The planner didn’t respond as expected. You can retry, or generate a new plan.';
    default:
      return 'The saved plan didn’t pass our checks, so it isn’t shown. Generate a new plan.';
  }
}
