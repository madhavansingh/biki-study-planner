import { cn } from '@/lib/cn';

interface ProgressBarProps {
  /** 0–100 */
  readonly value: number;
  readonly label: string;
  readonly tone?: 'blue' | 'green';
}

/** Accessible progress bar. Reference: mybiki.in teacher analytics `.track` (10px, rounded). */
export function ProgressBar({ value, label, tone = 'blue' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-valuetext={`${String(clamped)}%`}
      className="h-2.5 w-full overflow-hidden rounded-full bg-track"
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-200 ease-out',
          tone === 'green' ? 'bg-green' : 'bg-blue',
        )}
        style={{ width: `${String(clamped)}%` }}
      />
    </div>
  );
}
