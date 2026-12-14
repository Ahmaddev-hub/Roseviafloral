// Flat illustrated product placeholders, used by seed data until real photos are uploaded.
// /ph/bouquet?bg=FBE9E3&fg=E98F78  (fg is the flower colour; leaves are always green)

/** A round bloom with a curl of petals, at (x, y) with radius r */
const bloom = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" class="g"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.55}" class="g l"/>` +
  `<path d="M${x - r * 0.45} ${y}a${r * 0.45} ${r * 0.45} 0 1 1 ${r * 0.45} ${r * 0.45}M${x - r * 0.75} ${y - r * 0.1}a${r * 0.8} ${r * 0.8} 0 0 1 ${r * 1.4} ${-r * 0.45}" class="c"/>`;
const leafAt = (x: number, y: number, deg: number, len = 90) =>
  `<path d="M0 0C${len * 0.3} ${-len * 0.28} ${len * 0.75} ${-len * 0.25} ${len} 0C${len * 0.75} ${len * 0.25} ${len * 0.3} ${len * 0.28} 0 0Z" class="lf" transform="translate(${x} ${y}) rotate(${deg})"/>`;
const flowers = (pts: [number, number, number][]) => pts.map(([x, y, r]) => bloom(x, y, r)).join("");

const shapes: Record<string, string> = {
  bouquet: `
    ${leafAt(300, 340, -158, 175)}${leafAt(300, 340, -22, 175)}${leafAt(300, 320, -128, 165)}${leafAt(300, 320, -52, 165)}
    ${flowers([[230, 270, 52], [370, 270, 52], [300, 225, 58], [255, 345, 46], [345, 345, 46], [300, 310, 50]])}
    <path d="M196 360 L404 360 L330 640 L270 640 Z" class="w"/>
    <path d="M196 360 L300 470 L404 360 L360 640 L240 640 Z" class="w d"/>
    <path d="M256 520 L344 520" class="rb"/><circle cx="300" cy="520" r="12" class="g d"/>`,
  rose: `
    <path d="M300 330 L300 650" class="st"/>${leafAt(300, 480, -35, 100)}${leafAt(300, 560, -150, 90)}
    ${bloom(300, 270, 90)}`,
  vase: `
    ${leafAt(300, 370, -165, 170)}${leafAt(300, 370, -15, 170)}${leafAt(300, 340, -120, 160)}${leafAt(300, 340, -60, 160)}
    ${flowers([[225, 290, 50], [375, 290, 50], [300, 240, 58], [262, 350, 44], [338, 350, 44]])}
    <path d="M232 390 L368 390 Q392 470 372 560 Q360 640 300 640 Q240 640 228 560 Q208 470 232 390 Z" class="w"/>
    <rect x="236" y="384" width="128" height="18" rx="6" class="w d"/>`,
  box: `
    ${flowers([[215, 330, 46], [290, 310, 50], [365, 330, 46], [250, 375, 42], [330, 375, 42], [400, 380, 36], [180, 385, 36]])}
    <ellipse cx="300" cy="420" rx="150" ry="34" class="w d"/>
    <path d="M150 420 L150 590 Q300 640 450 590 L450 420 Q300 460 150 420 Z" class="w"/>
    <path d="M150 500 Q300 540 450 500" class="rb"/>`,
  wreath: `
    <circle cx="300" cy="370" r="170" class="st" fill="none"/>
    ${Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return leafAt(300 + 170 * Math.cos(a), 370 + 170 * Math.sin(a), (a * 180) / Math.PI + 70 + (i % 2) * 40, 70); }).join("")}
    ${flowers([[300, 545, 40], [250, 528, 30], [350, 528, 30], [300, 200, 30]])}`,
  plant: `
    ${leafAt(300, 420, -100, 180)}${leafAt(300, 420, -60, 170)}${leafAt(300, 420, -140, 160)}${leafAt(300, 420, -20, 150)}${leafAt(300, 420, -170, 140)}
    ${flowers([[300, 230, 34]])}
    <path d="M210 420 L390 420 L366 620 L234 620 Z" class="w"/><rect x="200" y="410" width="200" height="34" rx="6" class="w d"/>`,
  tulips: `
    ${[220, 260, 300, 340, 380].map((x, i) => `<path d="M${x} ${300 - (i % 2) * 40} Q${(x + 300) / 2} 480 300 560" class="st"/>`).join("")}
    ${[220, 260, 300, 340, 380].map((x, i) => `<path d="M${x - 30} ${270 - (i % 2) * 40} Q${x - 32} ${330 - (i % 2) * 40} ${x} ${330 - (i % 2) * 40} Q${x + 32} ${330 - (i % 2) * 40} ${x + 30} ${270 - (i % 2) * 40} L${x + 15} ${290 - (i % 2) * 40} L${x} ${262 - (i % 2) * 40} L${x - 15} ${290 - (i % 2) * 40} Z" class="g"/>`).join("")}
    ${leafAt(300, 520, -120, 110)}${leafAt(300, 520, -60, 110)}
    <path d="M250 520 L350 520 L330 600 L270 600 Z" class="w d"/>`,
  bra: `
    <path d="M196 330 L226 190" class="s"/><path d="M404 330 L374 190" class="s"/>
    <path d="M140 430 Q150 300 292 322 L300 430 Z" class="g"/>
    <path d="M460 430 Q450 300 308 322 L300 430 Z" class="g"/>
    <rect x="130" y="428" width="340" height="40" rx="6" class="g d"/>`,
  brief: `
    <rect x="150" y="270" width="300" height="34" rx="6" class="g d"/>
    <path d="M152 304 L448 304 L440 360 Q360 384 334 510 L266 510 Q240 384 160 360 Z" class="g"/>`,
  tee: `
    <path d="M200 220 L262 196 Q300 244 338 196 L400 220 L482 300 L432 346 L402 314 L402 572 L198 572 L198 314 L168 346 L118 300 Z" class="g"/>`,
  lounge: `
    <rect x="206" y="160" width="188" height="30" rx="6" class="g d"/>
    <path d="M206 190 L394 190 L424 612 L334 612 L300 320 L266 612 L176 612 Z" class="g"/>`,
  sock: `
    <rect x="256" y="150" width="88" height="40" rx="6" class="g d"/>
    <path d="M256 190 L344 190 L344 420 Q344 468 384 496 L442 534 Q474 566 444 600 Q420 622 378 600 L282 544 Q248 520 256 470 Z" class="g"/>`,
  robe: `
    <path d="M220 168 L300 236 L380 168 L462 240 L420 302 L412 610 L188 610 L180 302 L138 240 Z" class="g"/>
    <path d="M300 236 L262 610" class="s"/>
    <rect x="182" y="380" width="236" height="22" rx="4" class="g d"/>`,
  slip: `
    <path d="M222 300 L246 170" class="s"/><path d="M378 300 L354 170" class="s"/>
    <path d="M210 300 Q300 344 390 300 L428 612 L172 612 Z" class="g"/>`,
  boxer: `
    <rect x="166" y="232" width="268" height="34" rx="6" class="g d"/>
    <path d="M168 266 L432 266 L452 528 L322 528 L300 420 L278 528 L148 528 Z" class="g"/>`,
  set: `
    <path d="M150 250 Q160 150 292 168 L300 250 Z" class="g"/>
    <path d="M450 250 Q440 150 308 168 L300 250 Z" class="g"/>
    <rect x="142" y="248" width="316" height="30" rx="6" class="g d"/>
    <rect x="170" y="380" width="260" height="30" rx="6" class="g d"/>
    <path d="M172 410 L428 410 L420 460 Q352 480 330 590 L270 590 Q248 480 180 460 Z" class="g"/>`,
};

function hex(v: string | null, fallback: string) {
  return v && /^[0-9a-fA-F]{6}$/.test(v) ? `#${v}` : fallback;
}

/** A wide flat-lay of blooms and leaves, used behind the homepage headline until a real photo is uploaded */
function heroSvg() {
  const tones = ["#F2B8A6", "#E98F78", "#F6CFC4", "#C9485B", "#F7F4EC", "#EFA3B5", "#F4D35E"];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const leaves: string[] = [];
  const blooms: string[] = [];
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 1600, y = rnd() * 900;
    leaves.push(`<path d="M0 0C40 -38 100 -34 135 0C100 34 40 38 0 0Z" fill="${rnd() > 0.5 ? "#8fb36d" : "#6f9a4f"}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(rnd() * 360).toFixed(0)}) scale(${(0.6 + rnd() * 0.8).toFixed(2)})"/>`);
  }
  for (let i = 0; i < 34; i++) {
    const x = rnd() * 1600, y = rnd() * 900, r = 34 + rnd() * 46;
    const c = tones[Math.floor(rnd() * tones.length)];
    blooms.push(`<g fill="${c}">${bloom(+x.toFixed(0), +y.toFixed(0), +r.toFixed(0)).replace(/class="g"/g, "").replace(/class="g l"/g, 'class="l"')}</g>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <style>.l{fill:#fff;opacity:.3} .c{fill:none;stroke:#000;stroke-opacity:.16;stroke-width:5;stroke-linecap:round}</style>
  <rect width="1600" height="900" fill="#eef4e6"/>${leaves.join("")}${blooms.join("")}</svg>`;
}

export async function GET(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const url = new URL(req.url);
  const bg = hex(url.searchParams.get("bg"), "#FBE9E3");
  const fg = hex(url.searchParams.get("fg"), "#E98F78");
  if (kind === "hero") {
    return new Response(heroSvg(), { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable" } });
  }
  const body = shapes[kind] ?? shapes.bouquet;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice">
  <style>.g{fill:${fg}} .d{filter:brightness(.88)} .s{stroke:${fg};stroke-width:10;stroke-linecap:round;fill:none}
  .l{fill:#fff;opacity:.28} .c{fill:none;stroke:#000;stroke-opacity:.18;stroke-width:5;stroke-linecap:round}
  .lf{fill:#8fb36d} .st{stroke:#6f9a4f;stroke-width:8;stroke-linecap:round;fill:none} .w{fill:#fdfcf9} .rb{stroke:${fg};stroke-width:12;fill:none}</style>
  <rect width="600" height="750" fill="${bg}"/>
  <g transform="translate(0 40)">${body}</g>
</svg>`;

  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
