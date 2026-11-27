/**
 * Transport to the mock server with deterministic delays and injected network-level faults.
 * Requests and responses are JSON round-tripped, so nothing is shared by reference: the client
 * sees exactly what a real network would deliver.
 */
import {
  NetworkError,
  type HttpRequest,
  type HttpResponse,
  type Transport,
} from '@/services/api/transport';

import { scenarioConfig } from './scenarios';
import type { MockServer } from './server';
import type { ScenarioId } from './types';

interface MockTransportOptions {
  readonly server: MockServer;
  readonly getScenario: () => ScenarioId;
  /** Override delays (tests use 0). `null` still means "never answers". */
  readonly delayFor?: (scenario: ScenarioId) => number | null;
}

const isGenerate = (request: HttpRequest) => request.method === 'POST' && request.path === '/plans';

function wait(ms: number | null, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const abort = () => {
      if (timer !== undefined) clearTimeout(timer);
      reject(new DOMException('The request was aborted.', 'AbortError'));
    };
    if (signal.aborted) {
      abort();
      return;
    }
    const timer = ms === null ? undefined : setTimeout(resolve, ms);
    signal.addEventListener('abort', abort, { once: true });
  });
}

const roundTrip = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export function createMockTransport({
  server,
  getScenario,
  delayFor,
}: MockTransportOptions): Transport {
  let lastGenerateOperationId: string | null = null;

  return {
    async send(request, signal): Promise<HttpResponse> {
      const scenario: ScenarioId = isGenerate(request) ? getScenario() : 'normal';
      await wait(delayFor ? delayFor(scenario) : scenarioConfig(scenario).delayMs, signal);
      if (scenario === 'offline') throw new NetworkError('No network connection (simulated).');

      let outgoing = roundTrip(request);
      if (isGenerate(request) && scenario === 'operationConflict' && lastGenerateOperationId) {
        // Fault: a buggy client/proxy reuses the previous operation id for a new payload.
        outgoing = {
          ...outgoing,
          body: { ...(outgoing.body as object), operationId: lastGenerateOperationId },
        };
      }
      if (isGenerate(outgoing)) {
        const body = outgoing.body as { operationId?: unknown } | undefined;
        if (typeof body?.operationId === 'string') lastGenerateOperationId = body.operationId;
      }

      let response = server.handle(outgoing, scenario);
      if (scenario === 'duplicateReplay') {
        // Fault: the same request arrives twice (e.g. a retry after a dropped connection).
        response = server.handle(roundTrip(outgoing), scenario);
      }
      return roundTrip(response);
    },
  };
}
