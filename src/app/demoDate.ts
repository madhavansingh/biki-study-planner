import { resolveDemoDate } from '@/lib/calendarDate';

/**
 * Demo date resolved once at start-up from `VITE_DEMO_DATE` (see .env.example).
 * An invalid value is reported, not silently accepted, and the assessment date is used instead.
 */
export const DEMO_DATE_RESOLUTION = resolveDemoDate(import.meta.env.VITE_DEMO_DATE);

if (DEMO_DATE_RESOLUTION.source === 'invalidEnv') {
  console.warn(
    `[BIKI Study Planner] VITE_DEMO_DATE="${DEMO_DATE_RESOLUTION.rejectedValue}" is not a valid ` +
      `YYYY-MM-DD calendar date. Using ${DEMO_DATE_RESOLUTION.date} instead.`,
  );
}
