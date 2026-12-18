"use client";

import { useEffect, useRef } from "react";

type Figure = { name: string; means: string; range: [number, number, number]; mount: (host: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string } }, value: number) => { destroy: () => void } };
type HLKernel = { inject: (root: Document) => void; mk: (tag: string, attrs: Record<string, string>, parent: Element) => SVGSVGElement };
type HLWindow = Window & { HL?: HLKernel; hairline?: (f: Figure) => void };

let loading: Promise<Figure> | null = null;

/** Loads the Hairline engine and the buckets figure once, from /public (iframes are blocked site-wide, so it runs inline). */
function loadFigure(): Promise<Figure> {
  if (loading) return loading;
  const w = window as HLWindow;
  const script = (src: string) => new Promise<void>((ok, fail) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => ok();
    s.onerror = () => fail(new Error(`Could not load ${src}`));
    document.head.appendChild(s);
  });
  loading = new Promise<Figure>((resolve, reject) => {
    w.hairline = (f) => resolve(f);
    script("/hairline/kernel.js").then(() => script("/hairline/buckets.js")).catch(reject);
  });
  loading.catch(() => { loading = null; });
  return loading;
}

/** A florist's stand of empty buckets that answers the pointer: for "nothing here" moments. */
export function HairlineFigure({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let handle: { destroy: () => void } | null = null;
    let gone = false;
    loadFigure().then((fig) => {
      const el = stage.current;
      const HL = (window as HLWindow).HL;
      if (gone || !el || !HL) return;
      HL.inject(document);
      el.setAttribute("data-hairline", fig.name);
      const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, el);
      handle = fig.mount({ stage: el, svg, read: { textContent: "" } }, fig.range[1]);
    }).catch(() => {});
    return () => {
      gone = true;
      handle?.destroy();
      stage.current?.replaceChildren();
    };
  }, []);

  return <div ref={stage} role="img" aria-label="An empty florist's stand" className={`hairline-rosevia ${className}`} style={style} />;
}
