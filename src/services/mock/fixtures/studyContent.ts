/**
 * Synthetic, generic study activities. Deliberately not tied to any real syllabus, board or
 * textbook (assessment p.1–2: synthetic data; no externally sourced content).
 */
import type { Subject } from '@/features/planner/types/planner';

export interface StudyActivity {
  readonly title: string;
  readonly objective: string;
}

export const STUDY_ACTIVITIES: Readonly<Record<Subject, readonly StudyActivity[]>> = {
  Mathematics: [
    {
      title: 'Core methods practice',
      objective:
        'Work through a short set of practice questions and check each answer step by step.',
    },
    {
      title: 'Mistake review',
      objective: 'Redo questions you got wrong before and note what tripped you up.',
    },
    {
      title: 'Timed mixed questions',
      objective: 'Answer mixed questions against the clock to build exam pace.',
    },
  ],
  Science: [
    {
      title: 'Key concepts recap',
      objective: 'Summarise the main ideas of one topic in your own words.',
    },
    {
      title: 'Diagrams and definitions',
      objective: 'Redraw key diagrams from memory and check the labels and terms.',
    },
    {
      title: 'Application questions',
      objective: 'Explain how a concept applies to an everyday example.',
    },
  ],
  English: [
    {
      title: 'Reading comprehension',
      objective: 'Read a short passage and answer questions about its meaning and tone.',
    },
    {
      title: 'Writing practice',
      objective: 'Plan and write a short structured answer, then check it against a checklist.',
    },
    {
      title: 'Grammar and vocabulary',
      objective: 'Review common grammar points and practise new words in sentences.',
    },
  ],
  History: [
    {
      title: 'Timeline review',
      objective: 'Put key events in order and note one cause and one effect for each.',
    },
    {
      title: 'People and turning points',
      objective: 'Summarise why selected people or events mattered.',
    },
    {
      title: 'Source questions',
      objective: 'Practise reading a short source and explaining what it shows.',
    },
  ],
};

export const CATCH_UP_ACTIVITY: StudyActivity = {
  title: 'Catch-up and review',
  objective:
    'Kept free for anything you miss earlier in the week. If you are on track, use it to review this subject.',
};
