import { ART, NAME, SUB, TAG, VB_COMPACT, VB_FULL, VB_WORD, WORD_D } from "./logo-paths";

// Rosévia logo: a crowned rose beside ROSÉVIA, "FLORAL BOUTIQUE" between gold lines and the script tagline
// (see scripts/generate-logo.py). Variants:
//   "full"    everything, for the header and footer
//   "compact" without the tagline, for small spaces like the phone header
//   "word"    just ROSÉVIA, for the sticky menu, admin and drawers
// The lettering follows the surrounding text colour; size it with a height class, e.g. className="h-16".
export function Logo({ className = "h-7", variant = "word", light = false }: { className?: string; variant?: "full" | "compact" | "word"; /** On a dark background: gold tagline */ light?: boolean }) {
  if (variant === "word") {
    const [, , w, h] = VB_WORD.split(" ");
    return (
      <svg viewBox={VB_WORD} className={`w-auto ${className}`} style={{ aspectRatio: `${w} / ${h}` }} fill="currentColor" role="img" aria-label="Rosévia">
        <path d={WORD_D} />
      </svg>
    );
  }
  const vb = variant === "full" ? VB_FULL : VB_COMPACT;
  const [, , w, h] = vb.split(" ");
  return (
    <svg viewBox={vb} className={`w-auto ${className}`} style={{ aspectRatio: `${w} / ${h}` }} role="img" aria-label="Rosévia">
      {/* Fixed artwork generated from our own script, never user input */}
      <g dangerouslySetInnerHTML={{ __html: ART }} />
      <path fill="currentColor" transform={NAME.transform} d={NAME.d} />
      <path fill="currentColor" transform={SUB.transform} d={SUB.d} />
      {variant === "full" && <path fill={light ? "#d9b979" : "#9e2f3a"} transform={TAG.transform} d={TAG.d} />}
    </svg>
  );
}
