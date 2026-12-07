"use client";
import { Bar } from "@/components/common";
import { useStore } from "@/contexts/AppStore";
import { REVIEWS, REVIEW_DIST, REVIEW_TAGS } from "@/services/mock-data";
import { stars } from "@/services/pricing";

export default function Reviews() {
  const { s, a } = useStore();
  return <>
    <div className="card2">
      <div className="row"><b style={{ fontSize: 40, fontFamily: "Outfit" }}>4.8</b><div><div className="st">{stars(5)}</div><div className="small">126 reviews</div></div></div>
      {REVIEW_DIST.map((p, i) => <div className="mix" key={i}><span style={{ width: 30 }}>{5 - i}★</span><Bar pct={p} /><b>{p}%</b></div>)}
      <div style={{ marginTop: 10 }}>{REVIEW_TAGS.map(([n, c]) => <span key={n} className="tagr">{n} · {c}</span>)}</div>
    </div>
    {REVIEWS.map((r, i) => (
      <div className="rv" key={i}>
        <div className="row"><b style={{ flex: 1 }}>{r.name}</b><span className="small">{r.when}</span></div>
        <div className="st">{stars(r.rating)}</div>
        <p style={{ margin: "4px 0 8px" }}>{r.text}</p>
        {s.replied[i] ? <div className="small">✓ Replied: Thank you for choosing us!</div> : <button className="ghost" style={{ padding: 0 }} onClick={() => a.reply(i)}>Reply</button>}
      </div>
    ))}
  </>;
}
