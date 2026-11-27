/**
 * Shared primitive types used across features and services.
 * Type-only module: no runtime behaviour.
 */

/** Nominal typing helper so different string IDs cannot be mixed up. */
export type Brand<T, B extends string> = T & { readonly __brand: B };

/** Calendar date in ISO 8601 form, `YYYY-MM-DD`. */
export type IsoDate = Brand<string, 'IsoDate'>;

/** Instant in ISO 8601 form with offset, e.g. `2026-12-08T11:30:00.000Z`. */
export type IsoDateTime = Brand<string, 'IsoDateTime'>;

/** Display time zone mandated by the assessment (p.2). */
export type DisplayTimeZone = 'Asia/Kolkata';
