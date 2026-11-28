interface WorkspaceIntroProps {
  /** Formatted demo "today", e.g. "Mon, 7 Dec 2026". */
  readonly todayLabel: string;
}

/**
 * Compact page heading. Keeps BIKI's heavy, tight heading with one blue phrase, at product scale
 * rather than marketing-hero scale.
 */
export function WorkspaceIntro({ todayLabel }: WorkspaceIntroProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
      <div>
        <h1 className="text-[26px] leading-[1.15] font-extrabold tracking-[-0.035em] text-ink sm:text-[30px] lg:text-[32px]">
          Plan your week <span className="text-blue">before the exam.</span>
        </h1>
        <p className="mt-1.5 max-w-2xl text-[15px] text-muted">
          Set your exam date, daily time and subjects. Tick off each session as you finish it.
        </p>
      </div>
      <p className="shrink-0 text-sm text-muted">
        Today is <span className="font-semibold text-ink">{todayLabel}</span>
        <span aria-hidden="true"> · </span>
        Times in IST
      </p>
    </div>
  );
}
