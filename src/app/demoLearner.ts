import type { LearnerIdentity } from '@/components/layout/AppHeader';

/** Synthetic learner shown in the header. No authentication exists (R-SCOPE-02). */
export const DEMO_LEARNER: LearnerIdentity = {
  name: 'Meera Iyer',
  initials: 'MI',
  detail: 'Demo learner · Grade 10',
};
