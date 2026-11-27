import type { ApiError, ApiResponse } from './types';

/**
 * Carries a typed `ApiError` through React Query, which expects thrown errors. Hooks convert it
 * back with `toApiError`, so components only ever handle the typed union.
 */
export class ApiRequestError extends Error {
  override readonly name = 'ApiRequestError';
  readonly apiError: ApiError;

  constructor(apiError: ApiError) {
    super(`API request failed: ${apiError.kind}`);
    this.apiError = apiError;
  }
}

export function unwrap<T>(response: ApiResponse<T>): T {
  if (response.ok) return response.data;
  throw new ApiRequestError(response.error);
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiRequestError) return error.apiError;
  return { kind: 'unknown', message: error instanceof Error ? error.message : 'Unexpected error' };
}
