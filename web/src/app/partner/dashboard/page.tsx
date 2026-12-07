"use client";
import { useState } from "react";
import { Bar } from "@/components/common";
import { machineSummary } from "@/components/partner/machines";
import { useStore } from "@/contexts/AppStore";
import { DAILY, DAYS, KPIS, MIX } from "@/services/mock-data";

type Metric = "orders" | "kg" | "rev";
const fmt = (k: Metric, v: number) => (k === "rev" ? "₹" + v.toLocaleString("en-IN") : v + (k === "kg" ? " kg" : ""));

export default function Dashboard() {
  const { s } = useStore();
  const [day, setDay] = useState(6);
  const [m, setM] = useState<Metric>("orders");
  const d = DAILY[m], mx = Math.max(...d), pct = Math.min(100, DAILY.kg[day]);
  return <>
    <div className="card2">
      <div className="row" style={{ justifyContent: "space-between" }}><b>Daily wash</b><span className="small">{DAYS[day]}{day === 6 ? " · Today" : ""}</span></div>
      <div className="stats2">
        <div><b>{DAILY.orders[day]}</b>orders</div><div><b>{DAILY.kg[day]} kg</b>washed</div><div><b>₹{DAILY.rev[day].toLocaleString("en-IN")}</b>revenue</div>
      </div>
      <div className="slots">
        {([["orders", "Orders"], ["kg", "Kg washed"], ["rev", "Revenue"]] as [Metric, string][]).map(([k, n]) =>
          <button key={k} className={`slot ${m === k ? "on" : ""}`} onClick={() => setM(k)}>{n}</button>)}
      </div>
      <svg viewBox="0 0 320 140" style={{ width: "100%" }} role="group" aria-label="Weekly chart">
        {d.map((v, x) => {
          const h = Math.round((v / mx) * 90), on = x === day, cx = 29 + x * 44;
          return (
            <g key={x} tabIndex={0} role="button" aria-label={`${DAYS[x]} ${fmt(m, v)}`} onClick={() => setDay(x)} style={{ cursor: "pointer" }}>
              <rect x={14 + x * 44} y={112 - h} width="30" height={h} rx="7" fill={on ? "var(--blue)" : "var(--avabg)"} stroke="var(--lb)" />
              <text x={cx} y="132" textAnchor="middle" fontSize="11" fill="var(--mute)">{DAYS[x]}</text>
              {on && <text x={cx} y={106 - h} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink)">{fmt(m, v)}</text>}
            </g>
          );
        })}
      </svg>
      <div className="small" style={{ margin: "4px 0 6px" }}>Daily target 100 kg · {pct}% reached</div>
      <Bar pct={pct} />
    </div>
    <div className="card2"><b>Performance this week</b>
      <div className="kpis">{KPIS.map(([n, v, dl, up]) => <div key={n}><span className="small">{n}</span><b>{v}</b><em className={up ? "up" : "dn"}>{up ? "▲" : "▼"} {dl}</em></div>)}</div>
    </div>
    <div className="card2"><b>Service mix</b>
      {MIX.map(([n, p]) => <div className="mix" key={n}><span>{n}</span><Bar pct={p} /><b>{p}%</b></div>)}
    </div>
    <div className="card2"><b>Machines right now</b>
      <div className="mch">{machineSummary(s.machines).map(([n, v]) => <div key={n}><b>{v}</b><span className="small">{n}</span></div>)}</div>
    </div>
  </>;
}
