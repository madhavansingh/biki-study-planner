/**
 * Progress summary view model. `noPlan`, `unavailable`, `empty` and a ready plan with zero
 * completed sessions are deliberately distinct (assessment p.3, R-PROG-03).
 * Values are derived from the confirmed plan's sessions by `deriveProgress` (R-PROG-02).
 */
export type ProgressView =
  | { readonly status: 'noPlan' }
  /** A saved plan is being loaded: no figures yet (never shown as zeros). */
  | { readonly status: 'loading' }
  | { readonly status: 'unavailable' }
  | { readonly status: 'empty' }
  | {
      readonly status: 'ready';
      readonly plannedMinutes: number;
      readonly completedMinutes: number;
      readonly remainingMinutes: number;
      readonly completedSessions: number;
      readonly totalSessions: number;
      /** 0–100, by minutes; 0 when nothing is planned. */
      readonly percentComplete: number;
    };
