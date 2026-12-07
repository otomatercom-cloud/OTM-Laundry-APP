"use client";
import { audienceList, useStore } from "@/contexts/AppStore";
import { CLIENTS, OFFER_TEMPLATES, PARTNER_NAME } from "@/services/mock-data";

export default function Offers() {
  const { s, a } = useStore();
  const L = audienceList(s.audience);
  const seg = (k: string) => CLIENTS.filter(c => c.segment === k).length;
  const auds: [string, string][] = [["all", `All (${CLIENTS.length})`], ["VIP", `VIP (${seg("VIP")})`], ["Regular", `Regular (${seg("Regular")})`], ["Inactive", `Inactive 30+ d (${seg("Inactive")})`]];
  if (s.audience.startsWith("c:")) auds.push([s.audience, s.audience.slice(2)]);
  return <>
    <div className="card2"><b>Push an offer to previous clients</b>
      <p className="small" style={{ margin: "4px 0 10px" }}>Pick a template, choose who gets it and send.</p>
      <div className="small"><b>Template</b></div>
      <div className="slots" style={{ marginTop: 6 }}>{OFFER_TEMPLATES.map((t, i) => <button key={i} className={`slot ${s.offerTpl === i ? "on" : ""}`} onClick={() => a.pickTemplate(i)}>{t.title}</button>)}</div>
      <div className="small"><b>Send to</b></div>
      <div className="slots" style={{ marginTop: 6 }}>{auds.map(([k, n]) => <button key={k} className={`slot ${s.audience === k ? "on" : ""}`} onClick={() => a.setAudience(k)}>{n}</button>)}</div>
      <textarea rows={3} aria-label="Offer message" placeholder="Write your message" value={s.offerMsg} onChange={e => a.setOfferMsg(e.target.value)} />
      <div className="pvw"><div className="small">🧺 {PARTNER_NAME} · now</div><p>{s.offerMsg || "Your message appears here"}</p></div>
      <button className="btn" onClick={a.sendOffer} disabled={!L.length}>Send to {L.length} client{L.length === 1 ? "" : "s"}</button>
    </div>
    <div className="card2"><b>Sent offers</b>
      {s.offers.map(o => <div className="cl" key={o.id}><div className="g"><b>{o.title}</b><div className="small">{o.count} clients · {o.time} · {Math.round(o.count * 0.62)} opened</div></div></div>)}
    </div>
  </>;
}
