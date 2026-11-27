import { useState } from 'react';

import { WorkspaceMain } from '@/app/WorkspaceMain';
import { PlannerWorkspace } from '@/features/planner/components/PlannerWorkspace';

import { DevPreviewPanel } from './DevPreviewPanel';
import { getPreviewViews, isPreviewStateId, type PreviewStateId } from './designPreview';

const QUERY_KEY = 'preview';

function readInitialState(): PreviewStateId {
  const fromUrl = new URLSearchParams(window.location.search).get(QUERY_KEY);
  return isPreviewStateId(fromUrl) ? fromUrl : 'firstVisit';
}

/** Development wrapper: learner workspace + UI-state preview selector (`?preview=<id>`). */
export function DevPreviewWorkspace() {
  const [stateId, setStateId] = useState<PreviewStateId>(readInitialState);
  const views = getPreviewViews(stateId);

  const handleChange = (next: PreviewStateId) => {
    setStateId(next);
    const url = new URL(window.location.href);
    url.searchParams.set(QUERY_KEY, next);
    window.history.replaceState(null, '', url);
  };

  return (
    <>
      <WorkspaceMain>
        <PlannerWorkspace
          planView={views.plan}
          progressView={views.progress}
          configurationErrors={views.errors}
        />
      </WorkspaceMain>
      <DevPreviewPanel value={stateId} onChange={handleChange} />
    </>
  );
}
