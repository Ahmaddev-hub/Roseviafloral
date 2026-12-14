"""Draw the Rosévia logos as SVG: a crowned rose beside ROSÉVIA, "FLORAL BOUTIQUE" between two fine lines,
and the tagline "Where Flowers Speak Love" in script. Lettering is outlined to paths so it looks the same everywhere.

    python scripts/generate-logo.py <fonts folder> public

The fonts folder needs PlayfairDisplay.ttf (Playfair Display 500), Cinzel.ttf and GreatVibes.ttf (all from Google Fonts, OFL).
Writes public/logo.svg, public/logo-light.svg, public/logo-mark.svg, public/wordmark.svg
and src/components/logo-paths.ts for the <Logo> component.
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

fonts, out = sys.argv[1], sys.argv[2]
INK, PAPER = "#34392f", "#fdfcf9"
GOLD, GOLD_DARK = "#c3a063", "#a5834a"
ROSE, ROSE_DARK, ROSE_LIGHT = "#c8484f", "#9e2f3a", "#e06b6b"
LEAF, LEAF_DARK = "#8fb36d", "#6f9a4f"


class Face:
    def __init__(self, file):
        self.f = TTFont(f"{fonts}/{file}")
        self.gs, self.cmap, self.hmtx = self.f.getGlyphSet(), self.f.getBestCmap(), self.f["hmtx"]
        self.upm = self.f["head"].unitsPerEm

    def path(self, text, size, track=0.0):
        """Outline text `size` units per em, baseline at y=0. Returns (d, bounds)."""
        s = size / self.upm
        x, ds, bb = 0.0, [], None
        for ch in text:
            g = self.cmap[ord(ch)]
            t = (s, 0, 0, -s, x, 0)
            pen = SVGPathPen(self.gs)
            self.gs[g].draw(TransformPen(pen, t))
            ds.append(pen.getCommands())
            b = BoundsPen(self.gs)
            self.gs[g].draw(TransformPen(b, t))
            if b.bounds:
                bb = b.bounds if bb is None else (min(bb[0], b.bounds[0]), min(bb[1], b.bounds[1]), max(bb[2], b.bounds[2]), max(bb[3], b.bounds[3]))
            x += self.hmtx[g][0] * s + track * size
        return " ".join(d for d in ds if d), bb


serif, caps, script = Face("PlayfairDisplay.ttf"), Face("Cinzel.ttf"), Face("GreatVibes.ttf")


def f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def rose(x, y, s):
    """A rose head with stem and two leaves; (x, y) is the top-left of a 100 x 130 box, scaled by s."""
    return (f'<g transform="translate({f(x)} {f(y)}) scale({f(s)})">'
            f'<path d="M50 70C50 90 48 108 45 128" fill="none" stroke="{LEAF_DARK}" stroke-width="3.4" stroke-linecap="round"/>'
            f'<path d="M49 96C40 84 26 82 16 88C26 96 40 98 49 96Z" fill="{LEAF}"/>'
            f'<path d="M47 112C56 100 70 98 80 104C70 112 56 114 47 112Z" fill="{LEAF_DARK}"/>'
            f'<path d="M19 42C14 22 28 9 41 13C45 5 57 5 61 13C74 9 88 22 81 42Z" fill="{ROSE_DARK}"/>'
            f'<path d="M17 38C17 62 33 73 50 73C67 73 83 62 83 38C75 47 64 51 50 51C36 51 25 47 17 38Z" fill="{ROSE}"/>'
            f'<ellipse cx="50" cy="35" rx="20" ry="15" fill="{ROSE_LIGHT}"/>'
            f'<path d="M50 28C41 28 39 39 47 41C56 43 61 35 55 30" fill="none" stroke="{ROSE_DARK}" stroke-width="3.2" stroke-linecap="round"/>'
            f'<path d="M24 46C35 58 65 58 76 46M33 60C42 66 58 66 67 60" fill="none" stroke="{ROSE_DARK}" stroke-width="2.6" stroke-linecap="round"/>'
            f'</g>')


def crown(cx, y, w):
    """A small crown centred on cx with its top at y, w wide (drawn in a 100 x 60 box)."""
    s = w / 100
    return (f'<g transform="translate({f(cx - w / 2)} {f(y)}) scale({f(s)})" fill="{GOLD}">'
            f'<path d="M10 46L5 16L29 33L50 6L71 33L95 16L90 46Z"/>'
            f'<rect x="10" y="48" width="80" height="9" rx="2" fill="{GOLD_DARK}"/>'
            f'<circle cx="5" cy="14" r="5.5"/><circle cx="50" cy="5" r="5.5"/><circle cx="95" cy="14" r="5.5"/>'
            f'<circle cx="50" cy="36" r="5" fill="{ROSE}"/>'
            f'</g>')


def svg(vb, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="Rosévia">{body}</svg>\n'


def save(name, s):
    open(f"{out}/{name}", "w", encoding="utf-8").write(s)


# ---- Layout (units are arbitrary; the viewBox crops to the drawing) ----
CAP = 100                                   # cap height of ROSÉVIA, roughly
name_d, nb = serif.path("ROSÉVIA", 138, track=0.02)
name_w = nb[2] - nb[0]
ROSE_S = 1.15                               # rose box is 100 x 130 before scaling
rose_w, rose_h = 100 * ROSE_S, 130 * ROSE_S
gap = 10
name_x = rose_w + gap - nb[0]               # name starts right of the rose
base_y = 0                                  # baseline of ROSÉVIA
rose_y = base_y - rose_h + 34               # rose stem runs a little below the baseline
# Crown sits above the R
r_d, rb = serif.path("R", 138)
crown_w = (rb[2] - rb[0]) * 0.95
crown_cx = name_x + (rb[0] + rb[2]) / 2
crown_y = nb[1] - 6 - crown_w * 0.6

# FLORAL BOUTIQUE between lines, centred under the name
sub_d, sbb = caps.path("FLORAL BOUTIQUE", 30, track=0.22)
sub_w = sbb[2] - sbb[0]
mid = name_x + nb[0] + name_w / 2
sub_x = mid - sub_w / 2 - sbb[0]
sub_y = base_y + 52
line_y = sub_y - 11
line_l = (name_x + nb[0], sub_x + sbb[0] - 18)
line_r = (sub_x + sbb[2] + 18, name_x + nb[2])
lines = (f'<path d="M{f(line_l[0])} {f(line_y)}H{f(line_l[1])}M{f(line_r[0])} {f(line_y)}H{f(line_r[1])}" '
         f'stroke="{GOLD}" stroke-width="2.4"/>')

# Tagline in script, centred
tag_d, tb = script.path("Where Flowers Speak Love", 64)
tag_w = tb[2] - tb[0]
tag_x = mid - tag_w / 2 - tb[0]
tag_y = sub_y + 68

ROSE_G = rose(0, rose_y, ROSE_S)
CROWN_G = crown(crown_cx, crown_y, crown_w)


def body(text_fill, tag_fill, with_tag=True):
    parts = [ROSE_G, CROWN_G,
             f'<path fill="{text_fill}" transform="translate({f(name_x)} {f(base_y)})" d="{name_d}"/>',
             lines,
             f'<path fill="{text_fill}" transform="translate({f(sub_x)} {f(sub_y)})" d="{sub_d}"/>']
    if with_tag:
        parts.append(f'<path fill="{tag_fill}" transform="translate({f(tag_x)} {f(tag_y)})" d="{tag_d}"/>')
    return "".join(parts)


pad = 8
top = min(crown_y, rose_y) - pad
right = max(name_x + nb[2], tag_x + tb[2]) + pad
bottom_full = tag_y + tb[3] + pad
bottom_compact = max(sub_y + sbb[3], rose_y + rose_h) + pad
left = -pad
VB_FULL = f"{f(left)} {f(top)} {f(right - left)} {f(bottom_full - top)}"
VB_COMPACT = f"{f(left)} {f(top)} {f(right - left)} {f(bottom_compact - top)}"

save("logo.svg", svg(VB_FULL, body(INK, ROSE_DARK)))
save("logo-light.svg", svg(VB_FULL, body(PAPER, "#f3b6ae")))

# Square icon: crown over a rose on cream (favicon, app icon)
mark = (f'<rect width="400" height="400" rx="88" fill="{PAPER}"/>'
        + crown(200, 34, 150) + rose(88, 108, 2.2))
save("logo-mark.svg", svg("0 0 400 400", mark))

# Name only
wp = 4
VB_WORD = f"{f(nb[0] - wp)} {f(nb[1] - wp)} {f(name_w + 2 * wp)} {f(nb[3] - nb[1] + 2 * wp)}"
save("wordmark.svg", svg(VB_WORD, f'<path fill="{INK}" d="{name_d}"/>'))

ts = f'''// Generated by scripts/generate-logo.py: do not edit by hand.
export const VB_FULL = "{VB_FULL}";
export const VB_COMPACT = "{VB_COMPACT}";
export const VB_WORD = "{VB_WORD}";
/** Rose, crown and gold lines: fixed colours */
export const ART = {(ROSE_G + CROWN_G + lines)!r};
export const NAME = {{ transform: "translate({f(name_x)} {f(base_y)})", d: "{name_d}" }};
export const SUB = {{ transform: "translate({f(sub_x)} {f(sub_y)})", d: "{sub_d}" }};
export const TAG = {{ transform: "translate({f(tag_x)} {f(tag_y)})", d: "{tag_d}" }};
export const WORD_D = "{name_d}";
'''
open("src/components/logo-paths.ts", "w", encoding="utf-8").write(ts)
print("ok", VB_FULL, VB_COMPACT)
