// A fine line with a small sprig of leaves and a rosebud in the middle, set under section headings.
export function Ornament({ className = "", light = false }: { className?: string; light?: boolean }) {
  const stroke = light ? "rgb(253 252 249 / 0.7)" : "var(--color-sage-dark)";
  return (
    <svg viewBox="0 0 160 20" className={`h-5 w-40 ${className}`} aria-hidden>
      {/* Each line runs outwards from the bud, so it can draw itself out on scroll */}
      <path data-line d="M58 10H0" stroke={stroke} strokeWidth="1" />
      <path data-line d="M102 10H160" stroke={stroke} strokeWidth="1" />
      <g data-bud>
      <path d="M80 10C74 4 66 3 60 6C66 8 72 10 80 10ZM80 10C86 4 94 3 100 6C94 8 88 10 80 10Z" fill={light ? stroke : "var(--color-sage)"} />
      <path d="M80 10C76 14 70 16 64 15C69 12 74 11 80 10ZM80 10C84 14 90 16 96 15C91 12 86 11 80 10Z" fill={light ? stroke : "var(--color-sage-dark)"} />
      <circle cx="80" cy="10" r="4.2" fill="var(--color-peach)" />
      <path d="M78 10a2 2 0 1 1 2 2" fill="none" stroke="var(--color-wine)" strokeWidth=".9" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Centred section heading with an optional small line above and the ornament below. */
export function SectionTitle({ eyebrow, title, light = false, id }: { eyebrow?: string; title: string; light?: boolean; id?: string }) {
  return (
    <div className="reveal flex flex-col items-center text-center">
      {eyebrow && <p className={`caps mb-3 ${light ? "text-paper/75" : "text-wine"}`}>{eyebrow}</p>}
      <h2 id={id} className="text-balance font-serif text-[34px] leading-tight md:text-[46px]">{title}</h2>
      <Ornament className="ornament-draw mt-4" light={light} />
    </div>
  );
}
