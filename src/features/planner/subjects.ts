import { BookOpen, FlaskConical, Landmark, Sigma, type LucideIcon } from 'lucide-react';

import type { Subject } from './types/planner';

export interface SubjectAppearance {
  readonly icon: LucideIcon;
  /** Tinted surface (ink text only). Observed on mybiki.in #planner. */
  readonly surfaceClass: string;
  /** Decorative accent stripe; never used for text. */
  readonly accentClass: string;
}

/** Visual identity per subject. Colour is always paired with the subject name. */
export const SUBJECT_APPEARANCE: Record<Subject, SubjectAppearance> = {
  Mathematics: { icon: Sigma, surfaceClass: 'bg-subject-math', accentClass: 'bg-blue' },
  Science: { icon: FlaskConical, surfaceClass: 'bg-subject-science', accentClass: 'bg-teal' },
  English: { icon: BookOpen, surfaceClass: 'bg-subject-english', accentClass: 'bg-yellow' },
  History: { icon: Landmark, surfaceClass: 'bg-subject-history', accentClass: 'bg-coral' },
};
