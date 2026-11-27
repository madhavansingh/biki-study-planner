import { Info } from 'lucide-react';

/**
 * Development-stage message shown after a valid submit (Prompt 3). It is deliberately not a
 * plan success state: no plan is created and nothing is sent anywhere.
 */
export function ValidatedSubmissionNotice() {
  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-xl border border-sky-border bg-sky px-4 py-3 text-sm text-ink"
    >
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue" />
      <p>
        <strong className="font-bold">Settings validated.</strong> No plan has been created: study
        plan generation is connected in the next build stage (Prompt 4).
      </p>
    </div>
  );
}
