import { Wrench } from 'lucide-react';

import { PREVIEW_STATES, isPreviewStateId, type PreviewStateId } from './designPreview';

interface DevPreviewPanelProps {
  readonly value: PreviewStateId;
  readonly onChange: (value: PreviewStateId) => void;
}

/**
 * Developer tool for reviewing presentation states. Visually distinct (dashed, monospace label)
 * and outside the learner's <main> so it is not mistaken for learner functionality (p.5).
 */
export function DevPreviewPanel({ value, onChange }: DevPreviewPanelProps) {
  return (
    <aside
      aria-label="Developer tools"
      className="mx-auto mb-10 max-w-[1240px] px-4 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-control-border bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 font-mono text-sm font-bold text-ink">
          <Wrench aria-hidden="true" className="size-4" />
          DEV ONLY · UI state preview
          <span className="font-sans font-normal text-muted">
            (not part of the learner experience)
          </span>
        </p>
        <label className="flex items-center gap-2 text-sm font-semibold text-ink">
          State
          <select
            value={value}
            onChange={(event) => {
              if (isPreviewStateId(event.target.value)) onChange(event.target.value);
            }}
            className="h-11 rounded-control border border-control-border bg-white px-3 text-sm"
          >
            {PREVIEW_STATES.map((state) => (
              <option key={state.id} value={state.id}>
                {state.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </aside>
  );
}
