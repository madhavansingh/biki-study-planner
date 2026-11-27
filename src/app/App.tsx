/**
 * Minimal application shell (Prompt 1). Confirms React, TypeScript and Tailwind are wired.
 * The planner workspace (configuration area, plan area, progress summary) arrives in Prompts 2–5.
 */
export function App() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-4 py-12 sm:px-6">
      <section
        aria-labelledby="app-title"
        className="rounded-[22px] border border-border bg-white p-6 sm:p-8"
      >
        <p className="text-xs font-extrabold tracking-[0.06em] text-muted uppercase">
          BIKI · Study Planner
        </p>
        <h1 id="app-title" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          BIKI Study Planner
        </h1>
        <p className="mt-4 text-base text-muted">
          Development foundation is running. The study planner workspace is not implemented yet.
        </p>
      </section>
    </main>
  );
}
