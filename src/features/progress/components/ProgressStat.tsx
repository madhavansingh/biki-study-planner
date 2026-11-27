interface ProgressStatProps {
  readonly label: string;
  readonly value: string;
  readonly unit?: string | undefined;
}

/** One figure in the progress summary. */
export function ProgressStat({ label, value, unit }: ProgressStatProps) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-off-white px-3.5 py-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-xl font-extrabold tracking-tight text-ink tabular-nums">
        {value}
        {unit ? <span className="ml-1 text-sm font-semibold text-muted">{unit}</span> : null}
      </dd>
    </div>
  );
}
