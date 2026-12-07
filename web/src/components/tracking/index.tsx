"use client";
import { hasNotes, useStore } from "@/contexts/AppStore";
import type { Inspection, Job } from "@/types";

const RD = "M-300 40H700M-300 95H700M-300 250H700M60 -300V600M115 -300V600M320 -300V600", MJ = "M-300 195H700M255 -300V600";
/** Static street map from the prototype (`mapSVG`). `extra` is trusted SVG built below. */
export const mapSVG = (extra = "", vb = "0 0 390 300") =>
  `<rect x="-300" y="-300" width="1000" height="900" fill="var(--gl)"/><path d="M282 312C300 264 360 250 470 256V620H282Z" fill="var(--gw)"/><g fill="var(--gp)"><rect x="262" y="102" width="52" height="86" rx="10"/><rect x="122" y="202" width="126" height="41" rx="8"/><rect x="-20" y="102" width="74" height="86" rx="10"/></g><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="var(--gc)" stroke-width="12" d="${RD}"/><path stroke="var(--gr)" stroke-width="9" d="${RD}"/><path stroke="var(--gmc)" stroke-width="17" d="${MJ}"/><path stroke="var(--gm)" stroke-width="13" d="${MJ}"/></g><g fill="var(--gb)"><rect x="68" y="50" width="38" height="36" rx="4"/><rect x="262" y="50" width="50" height="36" rx="4"/><rect x="328" y="50" width="50" height="36" rx="4"/><rect x="68" y="110" width="38" height="70" rx="4"/><rect x="124" y="106" width="34" height="30" rx="4"/><rect x="214" y="106" width="32" height="30" rx="4"/><rect x="124" y="164" width="34" height="20" rx="4"/><rect x="214" y="164" width="32" height="20" rx="4"/><rect x="328" y="106" width="50" height="78" rx="4"/><rect x="68" y="206" width="38" height="34" rx="4"/><rect x="262" y="206" width="50" height="34" rx="4"/><rect x="328" y="206" width="50" height="34" rx="4"/><rect x="68" y="260" width="38" height="34" rx="4"/><rect x="122" y="260" width="60" height="34" rx="4"/><rect x="190" y="260" width="58" height="34" rx="4"/></g><g font-family="Outfit,sans-serif" text-anchor="middle" fill="var(--gt)" stroke="var(--gl)" stroke-width="3" paint-order="stroke"><text x="188" y="76" font-size="12" font-weight="600">Kakkanad</text><text x="284" y="72" font-size="9" font-weight="600">Infopark</text><text x="185" y="226" font-size="10" font-weight="600">Thrikkakara</text><text x="368" y="290" font-size="9" font-style="italic">Backwaters</text></g>${extra}`;

const SHOPP = '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.5 2.5 0 0 0 5 0a2.5 2.5 0 0 0 5 0a2.5 2.5 0 0 0 5 0"/><path d="M5.5 11.5V20h13v-8.5"/><path d="M10 20v-4.5h4V20"/>';
const esc = (t: string) => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const pinS = (x: number, y: number, c: string, t: string) => t === "🫧"
  ? `<g class="pin" transform="translate(${x} ${y})"><circle r="16" fill="#fff" stroke="#2a87e4" stroke-width="2"/><g transform="translate(-9 -9) scale(.75)" fill="none" stroke="#1666bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SHOPP}</g></g>`
  : `<g class="pin" transform="translate(${x} ${y})"><circle r="17" fill="${c}"/><text text-anchor="middle" y="6" font-size="17">${t}</text></g>`;
const lab = (x: number, y: number, t: string) => `<text x="${x}" y="${y + 34}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)" stroke="var(--bg)" stroke-width="3" paint-order="stroke">${esc(t)}</text>`;
const RIDER_POS: [number, number][] = [[60, 195], [115, 172], [185, 150], [60, 195], [115, 172], [185, 150]];

export function TrackingMap({ stage, laundryName, pill }: { stage: number; laundryName: string; pill: string }) {
  const [x, y] = RIDER_POS[Math.max(0, stage)];
  const rider = stage >= 1 && stage < 5 ? `<g transform="translate(${x} ${y})" style="transition:transform 1s"><circle r="16" fill="var(--blue)" stroke="#fff" stroke-width="3"/><text text-anchor="middle" y="6" font-size="16">🛵</text></g>` : "";
  const PD = "M60 195 H115 V150 H185", drop = stage >= 4;
  const route = `<path d="${PD}" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${PD}" stroke="${drop ? "#a6d12b" : "#1f7fe0"}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${drop ? "none" : "1 9"}" fill="none"/>`;
  const svg = mapSVG(route + pinS(185, 150, "var(--red)", "📍") + pinS(60, 195, "var(--bg)", "🫧") + lab(185, 150, "You · pickup and drop") + lab(60, 195, laundryName) + rider);
  return (
    <div className="map">
      <svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ touchAction: "none" }} dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="top"><span className="pill">{laundryName}</span><span className="pill">{pill}</span></div>
    </div>
  );
}

export function InspectionBody({ i }: { i: Inspection }) {
  return <>
    {!!i.tags?.length && <div>{i.tags.map(t => <span key={t} className="tagr" style={{ marginLeft: 0 }}>{t}</span>)}</div>}
    {i.note && <p className="small" style={{ marginTop: 6, color: "var(--ink)" }}>“{i.note}”</p>}
    {!!i.photos?.length && <div className="ph">{i.photos.map((p, k) => <span key={k}><img src={p} alt="Inspection photo" /></span>)}</div>}
  </>;
}

export function NotesStatus({ j }: { j: Job }) {
  if (!hasNotes(j)) return null;
  return <p className="small" style={{ marginTop: 6 }}>📝 Notes recorded · {j.notesAck || j.stage > 0 ? "read by the laundry ✓" : "waiting for the laundry to read them"}</p>;
}

export function InspectionCard({ j }: { j: Job }) {
  const { a } = useStore();
  const i = j.insp;
  if (!i) return null;
  if (i.clear) return <div className="insp" style={{ marginTop: 10 }}><b>✓ The laundry checked your clothes: no issues found</b></div>;
  return (
    <div className="warn" style={{ marginTop: 10 }}>
      <b>⚠ The laundry found something</b>
      <InspectionBody i={i} />
      {i.resp
        ? <div className="small" style={{ marginTop: 6 }}>{i.resp === 1 ? "You acknowledged this ✓" : "You raised a concern. The laundry will contact you."}</div>
        : <div className="row" style={{ marginTop: 8 }}><button className="mini" onClick={() => a.inspReply(1)}>OK, go ahead</button><button className="ghost" onClick={() => a.inspReply(2)}>I have a concern</button></div>}
    </div>
  );
}

export function Timeline({ steps, stage }: { steps: string[]; stage: number }) {
  return <ul className="tl">{steps.map((s, i) => <li key={i} className={i < stage ? "done" : i === stage ? "now" : ""}>{s}</li>)}</ul>;
}
