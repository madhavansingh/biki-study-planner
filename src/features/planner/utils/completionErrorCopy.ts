import type { ApiError } from '@/services/api/types';

/**
 * Why a completion change was not saved. Every message states that the last confirmed status is
 * still shown, because the UI never adopts an unconfirmed change (R-COMP-04/05).
 */
export function describeCompletionError(error: ApiError): string {
  switch (error.kind) {
    case 'conflict':
      return error.reason === 'versionMismatch'
        ? 'Not saved: this session was changed elsewhere. We reloaded its latest status. Check it and try again if needed.'
        : 'Not saved: the request conflicted with an earlier one. Try again.';
    case 'timeout':
      return 'Not confirmed: the planner did not answer in time. The last confirmed status is shown. Try again.';
    case 'offline':
      return 'Not saved: you appear to be offline. The last confirmed status is shown. Try again when connected.';
    case 'unavailable':
      return 'Not saved: the planner is temporarily unavailable. The last confirmed status is shown. Try again.';
    case 'rateLimited':
      return `Not saved: too many requests. Wait ${String(error.retryAfterSeconds)} seconds, then try again.`;
    case 'notFound':
      return 'Not saved: this session no longer exists. Generate a new plan.';
    case 'invalidResponse':
    case 'infeasiblePlan':
      return 'Not saved: the planner’s reply could not be verified, so it was ignored. The last confirmed status is shown.';
    case 'aborted':
    case 'unknown':
      return 'Not saved: something went wrong. The last confirmed status is shown. Try again.';
  }
}
