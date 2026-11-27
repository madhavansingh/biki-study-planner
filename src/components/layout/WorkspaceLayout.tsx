import type { ReactNode } from 'react';

interface WorkspaceLayoutProps {
  readonly intro: ReactNode;
  readonly configuration: ReactNode;
  readonly summary: ReactNode;
  readonly plan: ReactNode;
}

/**
 * One workspace with three areas (R-FEAT-02).
 * <1024px: single column (configuration → summary → plan).
 * ≥1024px: fixed-width configuration column beside summary + plan. Not sticky: the panel is taller than common laptop viewports, so sticking it would hide Generate.
 */
export function WorkspaceLayout({ intro, configuration, summary, plan }: WorkspaceLayoutProps) {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
      {intro}
      <div className="mt-6 grid items-start gap-5 lg:mt-8 lg:grid-cols-[minmax(340px,372px)_minmax(0,1fr)] lg:gap-6">
        <div className="min-w-0">{configuration}</div>
        <div className="flex min-w-0 flex-col gap-5">
          {summary}
          {plan}
        </div>
      </div>
    </div>
  );
}
