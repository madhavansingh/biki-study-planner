import { cn } from '@/lib/cn';

interface SwitchProps {
  readonly id: string;
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
  /** ID of the element that labels the switch. */
  readonly labelledBy: string;
  /** ID of the element that describes the switch's effect. */
  readonly describedBy?: string | undefined;
  readonly disabled?: boolean;
}

/** Accessible true/false switch (`role="switch"`). Space and Enter toggle it natively. */
export function Switch({
  id,
  checked,
  onCheckedChange,
  labelledBy,
  describedBy,
  disabled = false,
}: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => {
        onCheckedChange(!checked);
      }}
      className={cn(
        'relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150',
        'before:absolute before:-inset-x-1 before:-inset-y-2 before:content-[""]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'border-blue bg-blue' : 'border-control-border bg-track',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block size-5 rounded-full bg-white shadow-sm transition-transform duration-150 ease-out',
          checked ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  );
}
