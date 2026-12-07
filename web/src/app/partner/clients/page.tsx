"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/contexts/AppStore";
import { CLIENTS } from "@/services/mock-data";

export default function Clients() {
  const { a } = useStore();
  const router = useRouter();
  const [f, setF] = useState("all");
  const L = f === "all" ? CLIENTS : CLIENTS.filter(c => c.segment === f);
  return <>
    <div className="small" style={{ marginBottom: 8 }}>{CLIENTS.length} previous clients · 68% order again</div>
    <div className="slots">{["all", "VIP", "Regular", "Inactive"].map(k => <button key={k} className={`slot ${f === k ? "on" : ""}`} onClick={() => setF(k)}>{k === "all" ? "All" : k}</button>)}</div>
    {L.map(c => (
      <div className="cl" key={c.name}>
        <div className="ava">{c.name[0]}</div>
        <div className="g"><b>{c.name}</b><span className="tagr">{c.segment}</span>
          <div className="small">{c.orders} orders · ₹{c.spend.toLocaleString("en-IN")} · last order {c.daysAgo ? c.daysAgo + " d ago" : "today"}</div></div>
        <button className="mini" onClick={() => { a.setAudience("c:" + c.name); router.push("/partner/offers"); }}>Offer</button>
      </div>
    ))}
  </>;
}
