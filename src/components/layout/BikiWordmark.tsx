/**
 * Text wordmark in BIKI's style (heavy Inter, tight tracking, coloured full stops).
 * This is a typographic rendering, not the official logo image, which is not reused.
 */
export function BikiWordmark() {
  return (
    <span className="inline-flex items-baseline text-[22px] leading-none font-black tracking-[-0.06em] text-ink">
      <span className="sr-only">B.I.K.I.</span>
      <span aria-hidden="true">
        B<span className="text-blue">.</span>I<span className="text-yellow">.</span>K
        <span className="text-teal">.</span>I<span className="text-coral">.</span>
      </span>
    </span>
  );
}
