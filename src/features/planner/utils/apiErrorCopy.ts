import type { ApiError } from '@/services/api/types';

export interface ErrorCopy {
  readonly title: string;
  readonly message: string;
}

/**
 * Learner-facing explanation of a failed plan request. The detailed recovery UI (bounded retry,
 * Retry-After countdown) is Prompt 6; this copy already tells the truth about what happened.
 */
export function describePlanError(error: ApiError, during: 'generate' | 'restore'): ErrorCopy {
  if (during === 'restore') {
    return {
      title: 'We could not load your saved plan',
      message:
        error.kind === 'notFound'
          ? 'The saved plan no longer exists. Generate a new plan to continue.'
          : 'Your saved plan could not be loaded or did not pass our checks. Generate a new plan to continue.',
    };
  }
  switch (error.kind) {
    case 'timeout':
      return { title: 'The planner took too long to respond', message: 'No plan was created.' };
    case 'offline':
      return {
        title: 'You appear to be offline',
        message: 'Check your connection. No plan was created.',
      };
    case 'unavailable':
      return {
        title: 'The planner is temporarily unavailable',
        message: 'The service returned 503. No plan was created.',
      };
    case 'rateLimited':
      return {
        title: 'Too many requests',
        message: `Please wait ${String(error.retryAfterSeconds)} seconds before generating again.`,
      };
    case 'invalidResponse':
      return {
        title: 'We received an invalid plan and did not use it',
        message: 'The response was incomplete or badly formed.',
      };
    case 'infeasiblePlan':
      return {
        title: 'The returned plan broke the planning rules',
        message: error.issues[0]?.message ?? 'The plan did not pass our checks.',
      };
    case 'conflict':
      return {
        title: 'This request conflicted with an earlier one',
        message:
          'The same request id was already used for different settings, so nothing was changed.',
      };
    case 'notFound':
      return { title: 'The planner could not find that request', message: 'No plan was created.' };
    case 'aborted':
      return { title: 'The request was cancelled', message: 'No plan was created.' };
    case 'unknown':
      return { title: 'Something went wrong', message: 'No plan was created.' };
  }
}
