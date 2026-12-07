"use client";
import { useEffect, useState } from "react";
import { AddMachine, MachineCard, effState } from "@/components/partner/machines";
import { useStore } from "@/contexts/AppStore";

export default function Machines() {
  const { s } = useStore();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(t); }, []);
  const mc = s.machines;
  const busy = mc.filter(m => { const e = effState(m, now); return e === "run" || e === "done"; }).length;
  const util = mc.length ? Math.round((busy / mc.length) * 100) : 0;
  const cyc = mc.reduce((t, m) => t + m.cycles, 0);
  const hrs = (mc.reduce((t, m) => t + m.usedMin, 0) / 60).toFixed(1);
  return <>
    <div className="kpis k3">
      <div><span className="small">Engaged now</span><b>{busy}/{mc.length}</b></div>
      <div><span className="small">Utilisation</span><b>{util}%</b></div>
      <div><span className="small">Cycles today</span><b>{cyc}</b></div>
    </div>
    <p className="small" style={{ margin: "8px 0" }}>{hrs} machine hours used today</p>
    <AddMachine />
    {mc.length ? mc.map(m => <MachineCard key={m.id} m={m} now={now} />) : <div className="empty">No machines yet. Add your first one.</div>}
  </>;
}
