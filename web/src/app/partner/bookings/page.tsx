"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bar } from "@/components/common";
import { useStore } from "@/contexts/AppStore";
import { AREAS, BOOKINGS, CLIENTS, SERVICES } from "@/services/mock-data";
import { stars } from "@/services/pricing";
import type { BookingRecord } from "@/types";

function Bars({ rows }: { rows: [string, number][] }) {
  const mx = Math.max(1, ...rows.map(x => x[1]));
  return <>{rows.map(([n, c]) => <div className="mix" key={n}><span>{n}</span><Bar pct={(c / mx) * 100} /><b>{c}</b></div>)}</>;
}

function Detail({ b }: { b: BookingRecord }) {
  const { a } = useStore();
  const router = useRouter();
  const c = CLIENTS.find(x => x.name === b.customer) ?? { orders: 1, segment: "Regular" };
  const tl = b.state === "Cancelled" ? ["Booked", "Cancelled"] : b.state === "In progress" ? ["Booked", "Picked up"] : ["Booked", "Picked up", "Washed", "Delivered"];
  return (
    <div className="bkd">
      <div className="facts">
        <div><span className="small">Date</span><b>{b.date}</b></div>
        <div><span className="small">Area</span><b>{b.area}</b></div>
        <div><span className="small">Payment</span><b>{b.pay}</b></div>
        <div><span className="small">Turnaround</span><b>{b.hours ? b.hours + " h" : "–"}</b></div>
        <div><span className="small">Rating</span><b>{b.rating ? stars(b.rating) : "–"}</b></div>
        <div><span className="small">Client</span><b>{c.segment} · {c.orders} orders</b></div>
      </div>
      <div>{tl.map(t => <span key={t} className="tagr" style={{ marginLeft: 0 }}>✓ {t}</span>)}</div>
      <button className="mini" style={{ marginTop: 10 }} onClick={() => { a.setAudience("c:" + b.customer); router.push("/partner/offers"); }}>Send offer to {b.customer.split(" ")[0]}</button>
    </div>
  );
}

export default function Bookings() {
  const [bf, setBf] = useState("all");
  const [bs, setBs] = useState(-1);
  const [bo, setBo] = useState("new");
  const [bq, setBq] = useState("");
  const [bx, setBx] = useState("");

  const q = bq.toLowerCase();
  let L = BOOKINGS.filter(b => (bf === "all" || b.state === bf) && (bs < 0 || b.serviceId === bs) && (!q || b.customer.toLowerCase().includes(q) || b.id.toLowerCase().includes(q)));
  if (bo === "amount") L = [...L].sort((x, y) => y.price - x.price);
  if (bo === "kg") L = [...L].sort((x, y) => y.kg - x.kg);

  const D = L.filter(b => b.state === "Delivered"), sum = (a: BookingRecord[], f: (b: BookingRecord) => number) => a.reduce((x, y) => x + f(y), 0);
  const rev = sum(D, b => b.price), rt = D.filter(b => b.rating), avgR = rt.length ? (sum(rt, b => b.rating) / rt.length).toFixed(1) : "–";
  const cx = L.length ? Math.round((L.filter(b => b.state === "Cancelled").length / L.length) * 100) : 0;
  const grp = (f: (b: BookingRecord) => string, keys: string[]) => keys.map(k => [k, L.filter(b => f(b) === k).length] as [string, number]).filter(x => x[1]).sort((x, y) => y[1] - x[1]);
  const K: [string, string | number][] = [["Bookings", L.length], ["Revenue", "₹" + rev.toLocaleString("en-IN")], ["Avg order", "₹" + (D.length ? Math.round(rev / D.length) : 0)],
    ["Avg weight", (L.length ? (sum(L, b => b.kg) / L.length).toFixed(1) : 0) + " kg"], ["Cancelled", cx + "%"], ["Avg rating", avgR + " ★"]];

  return <>
    <div className="slots">
      {["all", "Delivered", "In progress", "Cancelled"].map(k => <button key={k} className={`slot ${bf === k ? "on" : ""}`} onClick={() => setBf(k)}>{k === "all" ? "All" : k}</button>)}
    </div>
    <div className="row" style={{ marginBottom: 10 }}>
      <select className="sel" aria-label="Service" value={bs} onChange={e => setBs(+e.target.value)}>
        <option value={-1}>All services</option>{SERVICES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <select className="sel" aria-label="Sort" value={bo} onChange={e => setBo(e.target.value)}>
        {[["new", "Newest"], ["amount", "Highest amount"], ["kg", "Heaviest"]].map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
    </div>
    <input className="srch" aria-label="Search bookings" placeholder="Search client or booking ID" value={bq} onChange={e => setBq(e.target.value)} />
    <div id="bkres">
      <div className="kpis k3">{K.map(([n, v]) => <div key={n}><span className="small">{n}</span><b>{v}</b></div>)}</div>
      <div className="card2" style={{ marginTop: 12 }}><b>By service</b><Bars rows={grp(b => SERVICES[b.serviceId].name, SERVICES.map(s => s.name))} /></div>
      <div className="card2"><b>Top areas</b><Bars rows={grp(b => b.area, AREAS)} /></div>
      <div className="small" style={{ margin: "4px 0" }}>{L.length} booking{L.length === 1 ? "" : "s"} · tap one for details</div>
      {L.length ? L.map(b => (
        <div className="bk" key={b.id}>
          <button className="bkr" aria-expanded={bx === b.id} onClick={() => setBx(bx === b.id ? "" : b.id)}>
            <div className="g"><b>{b.customer}</b><div className="small">{b.id} · {SERVICES[b.serviceId].name} · {b.kg} kg · {b.date}</div></div>
            <div className="p"><b>₹{b.price}</b><span className={`status ${b.state === "Cancelled" ? "x" : ""}`}>{b.state}</span></div>
          </button>
          {bx === b.id && <Detail b={b} />}
        </div>
      )) : <div className="empty">No bookings match.</div>}
    </div>
  </>;
}
