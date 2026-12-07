"use client";
import { useRef, useState } from "react";
import { Icon } from "@/components/common";
import { useStore } from "@/contexts/AppStore";
import type { Machine, MachineState, MachineType } from "@/types";

const MI: Record<MachineType, string> = {
  Washer: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 7h.01M11 7h.01"/>',
  Dryer: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M10 12c1-1 3 1 4 0M8 7h.01M11 7h.01"/>',
};
const LABEL: Record<MachineState, string> = { free: "Free", run: "Running", done: "Finished", maint: "Maintenance" };

export const effState = (m: Machine, now: number): MachineState => (m.state === "run" && now >= m.end ? "done" : m.state);

export function machineSummary(mc: Machine[]): [string, string][] {
  const f = (t: MachineType): [string, string] => { const L = mc.filter(m => m.type === t); return [t + "s", L.filter(m => m.state === "run").length + " of " + L.length + " running"]; };
  return [f("Washer"), f("Dryer"), ["Utilisation", (mc.length ? Math.round((mc.filter(m => m.state === "run").length / mc.length) * 100) : 0) + "%"]];
}

export function AddMachine() {
  const { s, a } = useStore();
  const [open, setOpen] = useState(false);
  const [t, setT] = useState<MachineType>("Washer");
  const name = useRef<HTMLInputElement>(null), cap = useRef<HTMLSelectElement>(null);
  const nextName = t + " " + (s.machines.filter(m => m.type === t).length + 1);
  if (!open) return <button className="mini" style={{ margin: "6px 0 12px" }} onClick={() => setOpen(true)}>+ Add machine</button>;
  return (
    <div className="card2"><b>Add a machine</b>
      <div className="slots" style={{ marginTop: 8 }}>
        {(["Washer", "Dryer"] as MachineType[]).map(x => <button key={x} className={`slot ${t === x ? "on" : ""}`} onClick={() => setT(x)}>{x}</button>)}
      </div>
      <div className="row" style={{ marginBottom: 10 }}>
        <input className="srch" style={{ margin: 0 }} ref={name} aria-label="Machine name" placeholder={nextName} />
        <select className="sel" ref={cap} aria-label="Capacity in kg" style={{ flex: "none", width: 90 }} defaultValue={10}>
          {[6, 8, 10, 12, 15, 20].map(c => <option key={c} value={c}>{c}</option>)}
        </select><span className="small">kg</span>
      </div>
      <div className="row">
        <button className="mini" onClick={() => { a.addMachine(t, name.current?.value.trim() || nextName, +(cap.current?.value ?? 10)); setOpen(false); }}>Add</button>
        <button className="ghost" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </div>
  );
}

export function MachineCard({ m, now }: { m: Machine; now: number }) {
  const { s, a } = useStore();
  const e = effState(m, now);
  const jobSel = useRef<HTMLSelectElement>(null), minSel = useRef<HTMLSelectElement>(null);
  const left = Math.max(0, Math.ceil((m.end - now) / 60000));
  const pct = m.dur ? Math.min(100, Math.round((1 - (m.end - now) / (m.dur * 60000)) * 100)) : 0;
  const j = s.jobs.find(x => x.id === m.job);
  const used = Math.min(100, Math.round((m.usedMin / 720) * 100));
  const loadable = s.jobs.filter(x => x.stage >= 2 && x.stage <= 4 && !s.machines.some(y => y !== m && y.job === x.id && y.state === "run"));
  const mins = m.type === "Washer" ? [30, 45, 60] : [30, 40, 60];

  let body: React.ReactNode;
  if (e === "run") body = <>
    <div className="small">{j ? `${j.id} · ${j.customer} · ${j.kg} kg` : "Walk-in load"}</div>
    <div className="bar2" style={{ margin: "8px 0" }}><i style={{ width: `${pct}%` }} /></div>
    <div className="row" style={{ justifyContent: "space-between" }}><span className="small">{left} min left</span><button className="ghost" style={{ padding: 0 }} onClick={() => a.freeMachine(m.id)}>Stop</button></div>
  </>;
  else if (e === "done") body = <>
    <div className="small">{j ? `${j.id} · ${j.customer}` : "Cycle complete"} · unload the machine</div>
    <button className="mini" style={{ marginTop: 8 }} onClick={() => a.freeMachine(m.id)}>Unload and free</button>
  </>;
  else if (e === "free") body = <>
    <div className="row">
      <select className="sel" ref={jobSel} aria-label="Order to load" defaultValue="">
        <option value="">Walk-in load</option>
        {loadable.map(x => <option key={x.id} value={x.id}>{x.id} · {x.customer} · {x.kg} kg</option>)}
      </select>
      <select className="sel" ref={minSel} aria-label="Minutes" style={{ flex: "none", width: 92 }} defaultValue={m.type === "Washer" ? 45 : 40}>
        {mins.map(x => <option key={x} value={x}>{x} min</option>)}
      </select>
    </div>
    <button className="mini" style={{ marginTop: 8 }} onClick={() => a.startMachine(m.id, jobSel.current?.value ?? "", +(minSel.current?.value ?? 45))}>Start cycle</button>
  </>;
  else body = <div className="small">Out of service</div>;

  return (
    <div className={`card2 mc ${e}`}>
      <div className="row"><span className="mi"><Icon path={MI[m.type]} /></span><div style={{ flex: 1 }}><b>{m.name}</b><div className="small">{m.type} · {m.cap} kg</div></div>
        <span className={`status ${e === "maint" ? "x" : ""}`}>{LABEL[e]}</span></div>
      <div style={{ marginTop: 10 }}>{body}</div>
      <div className="small" style={{ marginTop: 10 }}>Today: {m.cycles} cycles · {(m.usedMin / 60).toFixed(1)} h used</div>
      <div className="bar2" style={{ marginTop: 4, height: 6 }}><i style={{ width: `${used}%` }} /></div>
      <div className="row" style={{ marginTop: 8, justifyContent: "space-between" }}>
        <button className="ghost" style={{ padding: 0, fontSize: 13 }} onClick={() => a.toggleMaint(m.id)}>{m.state === "maint" ? "Back in service" : "Maintenance"}</button>
        <button className="ghost" style={{ padding: 0, fontSize: 13 }} onClick={() => a.removeMachine(m.id)}>Remove</button>
      </div>
    </div>
  );
}
