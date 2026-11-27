/** Joins class names, skipping falsy values. Avoids a runtime dependency for a one-liner. */
export function cn(...classes: readonly (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
