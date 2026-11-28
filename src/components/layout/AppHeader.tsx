import { BikiWordmark } from './BikiWordmark';

export interface LearnerIdentity {
  readonly name: string;
  readonly detail: string;
}

interface AppHeaderProps {
  readonly learner: LearnerIdentity;
}

/**
 * Compact product header: wordmark, workspace name and the synthetic learner context as plain
 * text (no avatar). Sticky with the reference's translucent cream and hairline edge.
 */
export function AppHeader({ learner }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-header-border bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href="#main"
            className="rounded-md"
            aria-label="B.I.K.I. Study Planner, go to workspace"
          >
            <BikiWordmark />
          </a>
          <span aria-hidden="true" className="h-5 w-px bg-header-border" />
          <p className="truncate text-sm font-semibold text-ink">Study Planner</p>
        </div>
        <p className="hidden text-sm text-muted sm:block">
          <span className="font-semibold text-ink">{learner.name}</span>
          <span aria-hidden="true"> · </span>
          {learner.detail}
        </p>
      </div>
    </header>
  );
}
