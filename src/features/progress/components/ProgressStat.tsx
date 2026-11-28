interface ProgressStatProps {
  readonly label: string;
  readonly value: string;
  readonly unit?: string | undefined;
}

/** One figure in the progress summary: muted label above a bold tabular value. */
export function ProgressStat({ label, value, unit }: ProgressStatProps) {
  return (
    <div className="flex flex-col gap-0.5 sm:pl-4 sm:first:pl-0">
      <dt className="text-xs font-semibold tracking-wider text-muted uppercase">{label}</dt>
      <dd className="text-xl font-extrabold tracking-tight text-ink tabular-nums">
        {value}
        {unit ? <span className="ml-1 text-sm font-semibold text-muted">{unit}</span> : null}
      </dd>
    </div>
  );
}
