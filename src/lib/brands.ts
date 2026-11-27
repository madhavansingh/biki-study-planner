/**
 * Checked constructors for branded primitive types. The single `as` per brand lives here, behind
 * a runtime check, so the rest of the code never asserts a brand on unchecked data.
 */
import type { IsoDateTime } from '@/types/common';

const ISO_DATE_TIME_WITH_OFFSET =
  /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,3})?)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/;

/** ISO 8601 date-time that states its offset (`Z` or `±hh:mm`). Timezone-free values are rejected. */
export function isIsoDateTimeWithOffset(value: unknown): value is IsoDateTime {
  return (
    typeof value === 'string' &&
    ISO_DATE_TIME_WITH_OFFSET.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

export function toIsoDateTime(value: string): IsoDateTime {
  if (!isIsoDateTimeWithOffset(value)) {
    throw new Error(`Invalid ISO date-time (an explicit offset is required): "${value}"`);
  }
  return value;
}
