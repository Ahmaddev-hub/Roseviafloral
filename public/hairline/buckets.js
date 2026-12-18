/**
 * Buckets: a florist's stepped stand of five tin buckets, every one of them
 * empty: the flowers are sold. The bucket under the pointer lifts off its step
 * and the rim goes bright; its neighbours rise a little, staggered outwards.
 * At rest the stand climbs to the back and the middle rim holds the bright
 * stroke. The read-out names the bucket and what it holds: none. The slider is
 * the stagger, in ms.
 *
 * The pattern: one of many. Tweens, a stagger by distance, and a hit test on
 * the buckets' resting rims, so a lifting bucket cannot flip the choice.
 */
const {
  Cam, fit, facing, hull, open, poly, proj, prism, put, ringAt, rings, rrect, run,
  tdone, tset, tval, tween, disposer, mk, pointer, register, solid,
} = HL;

const N = 5, G = 30, HALF = 15, RF = 8.2, RT = 11.6, BH = 21, BAND = 4, LIFT = 12, NEAR = 3.5;
const STEP = [26, 19.5, 13, 7, 2.5]; // back to front: the stand climbs away from the viewer
const REST_MARK = 2;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  // Fitted with the tallest bucket lifted, so no pose leaves the frame.
  const C = Cam(45, 0.5, 1.78);
  fit(C, [[-HALF, -HALF, 0], [HALF, (N - 1) * G + HALF, 0], [HALF, -HALF, 0], [-HALF, (N - 1) * G + HALF, 0], [0, 0, STEP[0] + BH + LIFT]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const buckets = [];
  for (let i = 0; i < N; i++) {
    const cy = i * G;
    // the step: one rounded block of the stand
    const [sr, si] = rings(-HALF, cy - HALF, HALF, cy + HALF, 4, 1.2);
    put(solid(g), prism(P, front, sr, si, 0, STEP[i]));
    // the bucket: a tapered tin, wider at the rim, with a rolled band just under it
    const ring = (r) => rrect(-r, cy - r, r, cy + r, r, 14);
    const rb = RF + (RT - RF) * (BH - BAND) / BH;
    const b = {
      foot: ring(RF), top: ring(RT), lip: ring(RT - 1.3), band: run(ring(rb), front),
      grp: mk("g", {}, g), z: tween(0), drawn: NaN,
    };
    b.sil = mk("path", { class: "sil" }, b.grp);
    b.rim = mk("path", { class: "nf" }, b.grp);
    b.bnd = mk("path", { class: "nf lo" }, b.grp);
    buckets.push(b);
  }

  function draw(i, lift) {
    const b = buckets[i];
    if (lift === b.drawn) return;
    b.drawn = lift;
    const z0 = STEP[i] + lift, z1 = z0 + BH;
    b.sil.setAttribute("d", poly(hull(ringAt(P, b.foot, z0).concat(ringAt(P, b.top, z1)))));
    b.rim.setAttribute("d", poly(ringAt(P, b.lip, z1)));
    b.bnd.setAttribute("d", open(ringAt(P, b.band, z1 - BAND)));
  }

  // Hit test on the resting rims: the nearest rest centre on screen, within reach.
  const centres = buckets.map((_, i) => P(0, i * G, STEP[i] + BH * 0.6));
  function hit([x, y]) {
    let best = -1, bd = 26;
    centres.forEach((c, i) => { const d = Math.hypot(x - c[0], y - c[1]); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    buckets.forEach((b, i) => { draw(i, tval(b.z, now)); if (!tdone(b.z, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  function mark(a) {
    const lit = a < 0 ? REST_MARK : a;
    buckets.forEach((b, i) => { b.rim.classList.toggle("hi", i === lit); b.sil.classList.toggle("hi", i === a); });
  }
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    buckets.forEach((b, i) => {
      const d = Math.abs(i - from);
      tset(b.z, a < 0 ? 0 : i === a ? LIFT : d === 1 ? NEAR : 0, now, d * stag);
    });
    mark(a);
    read.textContent = a < 0 ? "rest" : `bucket ${N - a} · 0`;
    B.wake();
  }

  mark(-1);
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "buckets",
  means: "A florist's stand of empty buckets: the one under the pointer lifts off its step, its neighbours rise in turn.",
  rules: [1, 2, 5, 9],
  range: [0, 45, 90],
  tour: [[150, 120], [200, 170], [250, 220], null],
  mount,
});
