import { ArrowRight, BookOpen, Calendar, Clock, RotateCcw, Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

import { SUBJECT_APPEARANCE } from '../subjects';

interface PlanEmptyStateProps {
  /** Moves focus to the first configuration field. */
  readonly onStart?: (() => void) | undefined;
}

const STEPS = [
  {
    icon: Calendar,
    title: 'Pick your exam date',
    description: 'Counts upcoming study days ahead (up to 7 days).',
  },
  {
    icon: Clock,
    title: 'Set daily study time',
    description: '30–240 min/day split cleanly into focused IST blocks.',
  },
  {
    icon: BookOpen,
    title: 'Choose subjects',
    description: 'Mix topics across days with optional catch-up slots.',
  },
] as const;

const PREVIEW_SESSIONS = [
  {
    time: '5:00 pm – 5:45 pm',
    duration: '45 min',
    subject: 'Mathematics' as const,
    title: 'Core methods practice',
    objective: 'Work through worked examples step by step.',
    catchUp: false,
  },
  {
    time: '6:00 pm – 6:45 pm',
    duration: '45 min',
    subject: 'Science' as const,
    title: 'Key concepts & recap',
    objective: 'Summarise core principles and check one diagram.',
    catchUp: true,
  },
] as const;

/**
 * First visit / no plan (SM-01): editorial onboarding empty state with 3 workflow steps, a
 * non-interactive illustrative example preview clearly separated from real plan/progress state,
 * and one clear next action.
 */
export function PlanEmptyState({ onStart }: PlanEmptyStateProps) {
  return (
    <div className="flex flex-col gap-6 pt-1 pb-2">
      {/* Intro & primary onboarding cue */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="mt-0.5 hidden size-11 shrink-0 items-center justify-center rounded-xl bg-sky text-blue sm:inline-flex"
          >
            <Sparkles className="size-5" />
          </span>
          <div>
            <p className="text-eyebrow tracking-[0.1em] text-muted uppercase">No study plan yet</p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight text-ink sm:text-[22px]">
              Your study week starts here
            </h3>
            <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-muted">
              Set your preferences in the configuration panel to generate a day-by-day IST timetable
              you can tick off as you study.
            </p>
          </div>
        </div>
        {onStart ? (
          <Button
            variant="secondary"
            size="sm"
            className="self-start sm:shrink-0"
            onClick={onStart}
            icon={<ArrowRight aria-hidden="true" className="size-4" />}
          >
            Start with your exam date
          </Button>
        ) : null}
      </div>

      {/* Three-step workflow guide */}
      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <li
              key={step.title}
              className="flex flex-col gap-2 rounded-xl border border-border bg-off-white/75 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  aria-hidden="true"
                  className="inline-flex size-6 items-center justify-center rounded-full bg-blue text-xs font-bold text-white"
                >
                  {index + 1}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex size-7 items-center justify-center rounded-lg bg-sky text-blue"
                >
                  <Icon className="size-4" />
                </span>
              </div>
              <p className="text-sm font-bold text-ink">{step.title}</p>
              <p className="text-sm leading-snug text-muted">{step.description}</p>
            </li>
          );
        })}
      </ol>

      {/* Clearly labelled illustrative schedule preview (no <article> or fake progress controls) */}
      <div className="rounded-xl border border-dashed border-border bg-off-white/55 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info">Example preview</Badge>
            <p className="text-sm font-medium text-muted">
              Illustrative layout only — your schedule will be generated from your choices
            </p>
          </div>
          <p className="text-sm font-semibold text-muted tabular-nums">Sample day · 1 h 30 min</p>
        </div>

        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-white">
          {PREVIEW_SESSIONS.map((item) => {
            const appearance = SUBJECT_APPEARANCE[item.subject];
            const Icon = appearance.icon;
            return (
              <li
                key={item.title}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink',
                      appearance.surfaceClass,
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p className="text-sm font-bold text-ink">{item.title}</p>
                      <span className="text-sm text-muted">· {item.subject}</span>
                      {item.catchUp ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky px-2 py-0.5 text-xs font-semibold text-blue">
                          <RotateCcw aria-hidden="true" className="size-3" />
                          Optional catch-up slot
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-sm text-muted">{item.objective}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-baseline gap-2 pl-11 sm:flex-col sm:items-end sm:gap-0 sm:pl-0">
                  <p className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">
                    {item.time}
                  </p>
                  <p className="text-sm text-muted tabular-nums">{item.duration}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
