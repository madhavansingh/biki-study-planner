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
import type { ScenarioId, ScenarioTarget } from './types';

interface MockTransportOptions {
  readonly server: MockServer;
  readonly getScenario: () => ScenarioId;
  /** Override delays (tests use 0). `null` still means "never answers". */
  readonly delayFor?: (scenario: ScenarioId) => number | null;
}

const isGenerate = (request: HttpRequest) => request.method === 'POST' && request.path === '/plans';
const isCompletion = (request: HttpRequest) =>
  request.method === 'PATCH' && /^\/sessions\/[^/]+\/completion$/.test(request.path);

function targetOf(request: HttpRequest): ScenarioTarget | null {
  if (isGenerate(request)) return 'generate';
  if (isCompletion(request)) return 'completion';
  return null;
}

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
  /** Operation ids whose first response was already dropped (`lostResponse` / `lostResponseCompletion`). */
  const droppedOnce = new Set<string>();

  return {
    async send(request, signal): Promise<HttpResponse> {
      const selected = getScenario();
      const scenario: ScenarioId =
        scenarioConfig(selected).target === targetOf(request) ? selected : 'normal';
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
      const bodyOpId = (outgoing.body as { operationId?: unknown } | undefined)?.operationId;
      const operationId = typeof bodyOpId === 'string' ? bodyOpId : null;
      if (isGenerate(outgoing) && operationId !== null) {
        lastGenerateOperationId = operationId;
      }

      if (scenario === 'lostResponse' || scenario === 'lostResponseCompletion') {
        // Server processes and commits normally first.
        const committed = server.handle(outgoing, 'normal');
        if (operationId !== null && !droppedOnce.has(operationId)) {
          droppedOnce.add(operationId);
          // Transport drops the response; client times out. Retry with same operationId replays.
          await wait(null, signal);
        }
        return roundTrip(committed);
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
