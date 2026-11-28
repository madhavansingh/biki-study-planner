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
 * ≥1024px (lg): 348px sticky configuration column beside summary + plan so 1024px laptop
 * plan rows retain comfortable horizontal room and 2×2 subject chips fit cleanly.
 * ≥1280px (xl): 376px sticky configuration column beside generous schedule workspace.
 */
export function WorkspaceLayout({ intro, configuration, summary, plan }: WorkspaceLayoutProps) {
  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:px-8 lg:pt-8">
      {intro}
      <div className="mt-6 grid items-start gap-5 lg:mt-7 lg:grid-cols-[356px_minmax(0,1fr)] lg:gap-5 xl:grid-cols-[376px_minmax(0,1fr)] xl:gap-7">
        <div className="workspace-sticky-config min-w-0">{configuration}</div>
        <div className="flex min-w-0 flex-col gap-5">
          {summary}
          {plan}
        </div>
      </div>
    </div>
  );
}
