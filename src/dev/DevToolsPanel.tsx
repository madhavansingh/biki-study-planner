import { Database, RotateCcw, Wrench } from 'lucide-react';
import { useSyncExternalStore } from 'react';

import { clearConfirmedPlanId } from '@/features/planner/services/confirmedPlanStorage';
import { clearFormDraft } from '@/features/planner/services/formStorage';
import { clearAllPendingOps } from '@/features/planner/services/pendingOpsStorage';
import type { MockBackend } from '@/services/mock/backend';
import { SCENARIOS, isScenarioId, scenarioConfig } from '@/services/mock/scenarios';

interface DevToolsPanelProps {
  readonly backend: MockBackend;
}

/**
 * DEVELOPMENT-ONLY scenario selector (assessment p.1, p.5). Rendered outside the learner's
 * <main>, visibly marked, and excluded from production builds (App renders it only when
 * `import.meta.env.DEV`). It talks to the mock backend; learner components never do.
 */
export function DevToolsPanel({ backend }: DevToolsPanelProps) {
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
      className="mx-auto mb-10 max-w-[1240px] px-4 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-4 rounded-2xl border-2 border-dashed border-control-border bg-white/70 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-mono text-sm font-bold text-ink">
            <Wrench aria-hidden="true" className="size-4" />
            DEV ONLY · Mock API scenario
            <span className="font-sans font-normal text-muted">
              (not part of the learner experience)
            </span>
          </p>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink sm:flex-row sm:items-center sm:gap-2">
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
          {config.description} Applies to{' '}
          <span className="font-mono">
            {config.target === 'generate' ? 'generatePlan' : 'setSessionCompletion'}
          </span>{' '}
          only. Adjustable vs fixed schedules come from the learner&apos;s switch.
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
            className="inline-flex h-9 items-center gap-2 self-start rounded-lg border border-control-border bg-white px-3 text-sm font-semibold text-ink hover:bg-off-white"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Reset mock server and reload
          </button>
        </div>
      </div>
    </aside>
  );
}
