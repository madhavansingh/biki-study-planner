/**
 * HTTP-shaped transport between the API adapter and a backend. The only backend today is the
 * in-browser mock (`services/mock`), but the adapter is written as if this were the network.
 */
export type HttpMethod = 'GET' | 'POST' | 'PATCH';

export interface HttpRequest {
  readonly method: HttpMethod;
  readonly path: string;
  readonly body?: unknown;
}

export interface HttpResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  /** Already-parsed JSON. Untrusted: the adapter validates it. */
  readonly body: unknown;
}

/** The request never reached the server (no connection). */
export class NetworkError extends Error {
  override readonly name = 'NetworkError';
}

export interface Transport {
  /** Must reject with an `AbortError` DOMException when `signal` aborts. */
  send(request: HttpRequest, signal: AbortSignal): Promise<HttpResponse>;
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}
