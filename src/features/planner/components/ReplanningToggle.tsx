import { Switch } from '@/components/ui/Switch';

import { REPLANNING_DESCRIPTION, REPLANNING_SWITCH_LABEL } from '../constants';

interface ReplanningToggleProps {
  readonly id: string;
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
}

/**
 * The assessment's true/false switch (R-CTRL-04). Its value is part of the validated PlannerInput
 * and selects the adjustable or fixed schedule fixture.
 */
export function ReplanningToggle({ id, checked, onCheckedChange }: ReplanningToggleProps) {
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  return (
    <div className="flex items-start justify-between gap-4 border-t border-border pt-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span id={labelId} className="text-sm font-bold text-ink">
          {REPLANNING_SWITCH_LABEL}
        </span>
        <span id={descriptionId} className="text-sm text-muted">
          {checked ? REPLANNING_DESCRIPTION.on : REPLANNING_DESCRIPTION.off}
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
