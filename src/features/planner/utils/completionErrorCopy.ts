import type { ApiError } from '@/services/api/types';

/**
 * Why a completion change was not saved. Each message says the last confirmed status is still
 * shown, because the UI never adopts an unconfirmed change (R-COMP-04/05).
 */
export function describeCompletionError(error: ApiError): string {
  switch (error.kind) {
    case 'conflict':
      return error.reason === 'versionMismatch'
        ? 'Not saved: this session changed elsewhere. We reloaded its latest status.'
        : 'Not saved: the request clashed with an earlier one.';
    case 'timeout':
      return 'Not confirmed: the planner didn’t answer in time. The last confirmed status is shown.';
    case 'offline':
      return 'Not saved: you appear to be offline. The last confirmed status is shown.';
    case 'unavailable':
      return 'Not saved: the planner is temporarily unavailable. The last confirmed status is shown.';
    case 'rateLimited':
      return 'Not saved: too many requests. The last confirmed status is shown.';
    case 'notFound':
      return 'Not saved: this session no longer exists. Generate a new plan.';
    case 'invalidResponse':
    case 'infeasiblePlan':
      return 'Not saved: the planner’s reply couldn’t be verified, so we ignored it.';
    case 'aborted':
    case 'unknown':
      return 'Not saved: the request failed unexpectedly. The last confirmed status is shown.';
  }
}
