import { AppHeader } from '@/components/layout/AppHeader';
import { DevPreviewWorkspace } from '@/dev/DevPreviewWorkspace';
import { PlannerWorkspace } from '@/features/planner/components/PlannerWorkspace';

import { DEMO_LEARNER } from './demoLearner';
import { FIRST_VISIT_PLAN_VIEW, FIRST_VISIT_PROGRESS_VIEW } from './initialViews';
import { WorkspaceMain } from './WorkspaceMain';

/**
 * Application shell. In development the workspace is wrapped by a clearly labelled UI-state
 * preview tool; production builds render the learner workspace only (the dev branch is removed).
 */
export function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to study planner
      </a>
      <AppHeader learner={DEMO_LEARNER} />
      {import.meta.env.DEV ? (
        <DevPreviewWorkspace />
      ) : (
        <WorkspaceMain>
          <PlannerWorkspace
            planView={FIRST_VISIT_PLAN_VIEW}
            progressView={FIRST_VISIT_PROGRESS_VIEW}
          />
        </WorkspaceMain>
      )}
    </>
  );
}
