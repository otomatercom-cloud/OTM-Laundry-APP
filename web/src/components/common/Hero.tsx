"use client";
import { useRef } from "react";
import { resizeImage, useStoredImage, useStoredNumber } from "@/lib/images";

const BUBBLES: [number, number, number, number][] = [[8, 34, 11, 0], [22, 18, 9, 3], [38, 44, 14, 1], [55, 22, 10, 5], [68, 52, 13, 2], [80, 26, 9, 6], [90, 38, 12, 4], [14, 60, 15, 7], [48, 14, 8, 8]];

export function RisingBubbles() {
  return <>{BUBBLES.map(([l, s, d, dl], i) => (
    <div key={i} className="bub rb" style={{ left: `${l}%`, width: s, height: s, animationDuration: `${d}s`, animationDelay: `-${dl}s` }} />
  ))}</>;
}

export function LoginBubbles() {
  return <>
    <div className="bub" style={{ width: 70, height: 70, right: 20, top: 40 }} />
    <div className="bub" style={{ width: 36, height: 36, right: 90, top: 140, animationDelay: "-3s" }} />
    <div className="bub" style={{ width: 100, height: 100, right: -30, top: 110, animationDelay: "-6s" }} />
  </>;
}

// Banner presets from the prototype (PRU). Index 0 = default gradient.
const sv = (b: string) => "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 360' preserveAspectRatio='xMidYMid slice'>" + b + "</svg>";
const LOOP = "<path d='M20 330C90 220 200 200 210 260C220 320 130 300 170 240C210 180 320 230 400 120' fill='none' stroke='#e4f47f' stroke-width='12' stroke-linecap='round'/>";
const gr = (a: string, b: string) => "<defs><linearGradient id='g' x1='0' y1='0' x2='0.4' y2='1'><stop offset='0' stop-color='" + a + "'/><stop offset='1' stop-color='" + b + "'/></linearGradient></defs><rect width='400' height='360' fill='url(#g)'/>";
const bu = "<g fill='none' stroke='#fff' stroke-width='2' opacity='.7'><circle cx='70' cy='60' r='22'/><circle cx='150' cy='110' r='10'/><circle cx='300' cy='50' r='30'/><circle cx='360' cy='150' r='14'/><circle cx='40' cy='200' r='12'/><circle cx='230' cy='300' r='26'/><circle cx='330' cy='320' r='10'/><circle cx='110' cy='320' r='16'/></g>";
const PRESETS: (string | null)[] = [null,
  sv(gr("#1f7fe0", "#a5d8fb") + "<g fill='#fff' opacity='.88'><ellipse cx='300' cy='90' rx='60' ry='20'/><ellipse cx='335' cy='78' rx='38' ry='20'/><ellipse cx='90' cy='300' rx='70' ry='22'/><ellipse cx='140' cy='288' rx='42' ry='22'/><ellipse cx='350' cy='250' rx='50' ry='16'/></g>" + LOOP),
  sv(gr("#1666bf", "#3ba3f0") + bu + LOOP),
  sv(gr("#1f7fe0", "#4aa8f2") + bu + "<ellipse cx='310' cy='300' rx='130' ry='20' fill='#e4f47f'/><rect x='250' y='110' width='120' height='180' rx='16' fill='#fff'/><rect x='250' y='110' width='120' height='28' rx='16' fill='#eaf4ff'/><circle cx='275' cy='124' r='5' fill='#a6d12b'/><circle cx='292' cy='124' r='4' fill='#1f7fe0'/><circle cx='310' cy='216' r='44' fill='#d6e8fa'/><circle cx='310' cy='216' r='35' fill='#5fb0f2'/><circle cx='300' cy='224' r='11' fill='#e4f47f'/><circle cx='322' cy='205' r='9' fill='#fff' opacity='.85'/>"),
  sv(gr("#0a1a33", "#1666bf") + "<g fill='#fff' opacity='.8'><circle cx='60' cy='50' r='2'/><circle cx='140' cy='90' r='1.5'/><circle cx='220' cy='40' r='2'/><circle cx='280' cy='130' r='1.5'/><circle cx='370' cy='200' r='2'/><circle cx='90' cy='170' r='1.5'/><circle cx='200' cy='210' r='2'/></g><circle cx='330' cy='70' r='28' fill='#e4f47f'/><circle cx='342' cy='62' r='26' fill='#0f2748'/>" + LOOP),
].map((s, i) => (i && s ? "data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, "%27") : null));

/** Hero banner image (upload or preset) kept per device. */
export function useHeroBanner() {
  const [hero, setHero] = useStoredImage("l24hero");
  const [pre, setPre] = useStoredNumber("l24pre", 0);
  const im = hero || PRESETS[pre];
  const style: React.CSSProperties | undefined = im ? { background: `linear-gradient(180deg,rgba(15,42,74,.22),rgba(15,42,74,.5)),url('${im}') center/cover` } : undefined;
  return { hero, pre, style, active: !!(hero || pre), setHero, reset: () => { setHero(null); setPre(0); } };
}

export function HeroUploadBar({ hb }: { hb: ReturnType<typeof useHeroBanner> }) {
  const inp = useRef<HTMLInputElement>(null);
  return (
    <div className="hbar">
      <button className="up" onClick={() => inp.current?.click()}>📷 {hb.hero ? "Change banner" : "Upload banner"}</button>
      {hb.active && <button className="up" onClick={hb.reset}>Reset</button>}
      <input ref={inp} type="file" accept="image/*" hidden onChange={async e => {
        const f = e.target.files?.[0]; e.target.value = "";
        if (f) try { hb.setHero(await resizeImage(f, 1000, 0.8)); } catch {}
      }} />
    </div>
  );
}
