/** Checked constructors for API identifiers (non-empty, no surrounding whitespace). */
import type { PlanId, SessionId } from '@/features/planner/types/planner';

import type { OperationId } from './types';

const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;

export function isValidId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

function checked(value: string, kind: string): string {
  if (!ID_PATTERN.test(value)) throw new Error(`Invalid ${kind}: "${value}"`);
  return value;
}

export const asPlanId = (value: string): PlanId => checked(value, 'plan id') as PlanId;
export const asSessionId = (value: string): SessionId => checked(value, 'session id') as SessionId;
export const asOperationId = (value: string): OperationId =>
  checked(value, 'operation id') as OperationId;

/** A new, unique operation ID for one logical operation (DECISIONS D-34). */
export function createOperationId(): OperationId {
  return asOperationId(`op_${globalThis.crypto.randomUUID()}`);
}
