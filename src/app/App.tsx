import { AppHeader } from '@/components/layout/AppHeader';
import { DevToolsPanel } from '@/dev/DevToolsPanel';
import { PlannerWorkspace } from '@/features/planner/components/PlannerWorkspace';

import { DEMO_LEARNER } from './demoLearner';
import { plannerBackend } from './plannerBackend';
import { WorkspaceMain } from './WorkspaceMain';

/**
 * Application shell. Development builds add the mock-API scenario selector below the learner
 * workspace; production builds drop that branch (and its module) entirely.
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
      <WorkspaceMain>
        <PlannerWorkspace />
      </WorkspaceMain>
      {import.meta.env.DEV ? <DevToolsPanel backend={plannerBackend} /> : null}
    </>
  );
}
