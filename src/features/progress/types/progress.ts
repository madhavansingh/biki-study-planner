/**
 * Progress summary view model. `noPlan`, `unavailable`, `empty` and a ready plan with zero
 * completed sessions are deliberately distinct (assessment p.3, R-PROG-03).
 * Values are derived from the confirmed plan's sessions by `deriveProgress` (R-PROG-02).
 */
export type ProgressView =
  | { readonly status: 'noPlan' }
  | { readonly status: 'unavailable' }
  | { readonly status: 'empty' }
  | {
      readonly status: 'ready';
      readonly plannedMinutes: number;
      readonly completedMinutes: number;
      readonly remainingMinutes: number;
      readonly completedSessions: number;
      readonly totalSessions: number;
    };
