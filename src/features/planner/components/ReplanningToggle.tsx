import { Switch } from '@/components/ui/Switch';

import { REPLANNING_SWITCH_LABEL } from '../constants';

interface ReplanningToggleProps {
  readonly id: string;
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
}

const DESCRIPTION = {
  on: 'On: if you miss a session, it moves to your next available study day.',
  off: 'Off: missed sessions stay on their original day and are marked as missed.',
} as const;

/** The assessment's true/false switch (R-CTRL-04). Its effect becomes observable in Prompt 4. */
export function ReplanningToggle({ id, checked, onCheckedChange }: ReplanningToggleProps) {
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-off-white p-4">
      <div className="flex min-w-0 flex-col gap-1">
        <span id={labelId} className="text-sm font-bold text-ink">
          {REPLANNING_SWITCH_LABEL}
        </span>
        <span id={descriptionId} className="text-sm text-muted">
          {checked ? DESCRIPTION.on : DESCRIPTION.off}
        </span>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        labelledBy={labelId}
        describedBy={descriptionId}
      />
    </div>
  );
}
