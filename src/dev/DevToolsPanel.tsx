import { ChevronDown, Database, RotateCcw, Wrench } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

import { clearConfirmedPlanId } from '@/features/planner/services/confirmedPlanStorage';
import { clearFormDraft } from '@/features/planner/services/formStorage';
import { clearAllPendingOps } from '@/features/planner/services/pendingOpsStorage';
import type { MockBackend } from '@/services/mock/backend';
import { SCENARIOS, isScenarioId, scenarioConfig } from '@/services/mock/scenarios';

interface DevToolsPanelProps {
  readonly backend: MockBackend;
}

const BODY_ID = 'dev-tools-panel-body';

/**
 * DEVELOPMENT-ONLY scenario selector (assessment p.1, p.5). Rendered outside the learner's
 * <main>, visibly marked, and excluded from production builds (App renders it only when
 * `import.meta.env.DEV`). Collapsed by default so the workspace stays quiet; click to configure.
 */
export function DevToolsPanel({ backend }: DevToolsPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const scenario = useSyncExternalStore(backend.scenarios.subscribe, backend.scenarios.get);
  const stats = useSyncExternalStore(backend.subscribe, backend.snapshot);
  const config = scenarioConfig(scenario);

  const resetBackend = () => {
    backend.reset();
    clearConfirmedPlanId();
    clearFormDraft();
    clearAllPendingOps();
    window.location.reload();
  };

  return (
    <aside
      aria-label="Developer tools"
      className="mx-auto mb-10 max-w-[1400px] px-4 sm:px-6 lg:px-8"
    >
      <div className="overflow-hidden rounded-xl border border-dashed border-border bg-white/75">
        <button
          type="button"
          onClick={() => {
            setExpanded((prev) => !prev);
          }}
          aria-expanded={expanded}
          aria-controls={BODY_ID}
          className="flex min-h-11 w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-left transition-colors hover:bg-white"
        >
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
            <Wrench aria-hidden="true" className="size-3.5 text-muted" />
            <span className="font-mono font-bold text-ink">DEV ONLY</span>
            <span className="text-muted">Mock API scenario:</span>
            <span className="rounded-full bg-track px-2 py-0.5 font-sans text-xs font-semibold text-ink">
              {config.label}
            </span>
          </span>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            {expanded ? 'Hide tools' : 'Configure'}
            <ChevronDown
              aria-hidden="true"
              className={`size-4 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
            />
          </span>
        </button>

        {expanded ? (
          <div
            id={BODY_ID}
            className="flex flex-col gap-3 border-t border-dashed border-border bg-white px-4 py-3.5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">
                Development-only harness (not part of the learner experience). Applies to{' '}
                <span className="font-mono text-ink">
                  {config.target === 'generate' ? 'generatePlan' : 'setSessionCompletion'}
                </span>{' '}
                only.
              </p>
              <label className="flex shrink-0 flex-col gap-1.5 text-sm font-semibold text-ink sm:flex-row sm:items-center sm:gap-2">
                Scenario
                <select
                  value={scenario}
                  onChange={(event) => {
                    if (isScenarioId(event.target.value)) backend.scenarios.set(event.target.value);
                  }}
                  className="h-11 w-full rounded-control border border-control-border bg-white px-3 text-sm sm:w-auto sm:max-w-[16rem]"
                >
                  {SCENARIOS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="text-sm text-muted">
              <span className="font-mono text-ink">{config.stateMatrixRows.join(', ')}</span> ·{' '}
              {config.description} Adjustable vs fixed schedules come from the learner&apos;s
              switch.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-sm text-ink">
                <Database aria-hidden="true" className="size-4" />
                plans: {stats.planCount} · operations: {stats.operationCount} · replays:{' '}
                {stats.replayCount}
              </p>
              <button
                type="button"
                onClick={resetBackend}
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-control-border bg-white px-3 text-sm font-semibold text-ink hover:bg-off-white sm:min-h-9"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Reset mock server and reload
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
