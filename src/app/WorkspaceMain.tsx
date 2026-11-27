import type { ReactNode } from 'react';

/** The learner's main landmark (skip-link target). Developer tools live outside it. */
export function WorkspaceMain({ children }: { readonly children: ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      {children}
    </main>
  );
}
