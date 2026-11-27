import { BikiWordmark } from './BikiWordmark';

export interface LearnerIdentity {
  readonly name: string;
  readonly initials: string;
  readonly detail: string;
}

interface AppHeaderProps {
  readonly learner: LearnerIdentity;
}

/**
 * Sticky product header. Reference: mybiki.in `.nav-wrap` — cream at 95% with blur and a
 * hairline bottom edge. Marketing navigation is omitted: this is a single-task workspace.
 */
export function AppHeader({ learner }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-header-border bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <a
            href="#main"
            className="rounded-md"
            aria-label="B.I.K.I. Study Planner, go to workspace"
          >
            <BikiWordmark />
          </a>
          <span aria-hidden="true" className="h-7 w-px bg-header-border" />
          <p className="truncate text-sm font-bold text-ink sm:text-[15px]">Study Planner</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right md:block">
            <p className="text-sm font-bold text-ink">{learner.name}</p>
            <p className="text-sm text-muted">{learner.detail}</p>
          </div>
          <span
            className="inline-flex size-10 items-center justify-center rounded-full bg-sky text-sm font-extrabold text-blue"
            aria-label={`${learner.name}, ${learner.detail}`}
            role="img"
          >
            <span aria-hidden="true">{learner.initials}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
