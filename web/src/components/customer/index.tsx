"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ProfilePic } from "@/components/common";
import { myJob, useStore } from "@/contexts/AppStore";
import { resizeImage, useStoredImage } from "@/lib/images";
import { CUSTOMER_NAME, PARTNER_NAME, REFERRAL_CODE, SERVICES, STAGE_CUSTOMER } from "@/services/mock-data";

export function Greeting() {
  return <div className="hi"><div><span className="small">Welcome back</span><b>{CUSTOMER_NAME}</b></div><ProfilePic k="C" /></div>;
}

const BANNER_SVG = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#1f7fe0"/><stop offset=".6" stop-color="#3ba3f0"/><stop offset="1" stop-color="#8fcdf8"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6efff"/><stop offset="1" stop-color="#2f8fe8"/></linearGradient></defs><rect width="360" height="160" fill="url(#bg)"/><path d="M240 0H290L335 130H195Z" fill="#fff" opacity=".14"/><ellipse cx="262" cy="142" rx="112" ry="20" fill="#e4f47f" opacity="1"/><ellipse cx="262" cy="138" rx="70" ry="7" fill="#1666bf" opacity=".3"/><g fill="none" stroke="#fff" opacity=".65"><circle cx="190" cy="34" r="8"/><circle cx="176" cy="66" r="5"/><circle cx="336" cy="28" r="6"/><circle cx="344" cy="72" r="9"/><circle cx="208" cy="14" r="4"/></g><path d="M310 20l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff" opacity=".9"/><rect x="215" y="40" width="90" height="98" rx="12" fill="#fff"/><rect x="215" y="40" width="90" height="20" rx="12" fill="#eaf4ff"/><circle cx="230" cy="50" r="4" fill="#a6d12b"/><circle cx="245" cy="50" r="3" fill="#1f7fe0"/><rect x="268" y="45" width="28" height="9" rx="3" fill="#1f7fe0"/><circle cx="260" cy="100" r="30" fill="#d6e8fa"/><circle cx="260" cy="100" r="24" fill="url(#gl)"/><circle cx="252" cy="106" r="8" fill="#e4f47f"/><circle cx="267" cy="95" r="7" fill="#fff" opacity=".85"/><circle cx="263" cy="110" r="6" fill="#1f7fe0"/><path d="M244 90a20 20 0 0 1 14-10" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/><rect x="158" y="102" width="24" height="16" rx="6" fill="#e4f47f"/><rect x="172" y="98" width="20" height="18" rx="6" fill="#fff" opacity=".9"/><path d="M150 114H198L191 138H157Z" fill="#fff"/><path d="M154 124H194" stroke="#d6e8fa" stroke-width="2"/>`;

export function PromoBanner() {
  return (
    <div className="banner">
      <svg viewBox="0 0 360 160" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BANNER_SVG }} />
      <div className="tx"><h3>Laundry day, sorted.</h3><p>We pick up, wash and drop back at your door.</p><span className="bp">Free pickup · Ready in 24 hrs</span></div>
    </div>
  );
}

export function OfferInbox() {
  const { s, a } = useStore();
  const router = useRouter();
  return <>{s.inbox.filter(x => !x.dismissed).map(o => (
    <div className="offer" key={o.id}>
      <div className="row"><span style={{ fontSize: 22 }}>🎁</span><div style={{ flex: 1 }}><b>{PARTNER_NAME}</b><div className="small">{o.title} · {o.time}</div></div>
        <button className="ghost" aria-label="Dismiss offer" onClick={() => a.dismissOffer(o.id)}>✕</button></div>
      <p>{o.msg}</p>
      <button className="mini" onClick={() => { if (o.pct) a.setPromo({ code: o.code, pct: o.pct }); a.setDraft({ laundryId: 0 }); router.push("/customer/booking"); }}>
        {o.pct ? "Use offer · " + o.code : "Book now"}
      </button>
    </div>
  ))}</>;
}

export function ActiveOrder() {
  const { s } = useStore();
  const router = useRouter();
  const j = myJob(s);
  if (!j || j.stage < 0 || j.stage >= 5) return null;
  return (
    <button className="addr" onClick={() => router.push(`/customer/tracking/${j.id}`)}><span className="dot" />
      <span><b>Active order · {STAGE_CUSTOMER[j.stage]}</b><br /><span className="small">{j.id} · tap to track</span></span></button>
  );
}

export function AddressRows() {
  return <>
    <button className="addr"><span className="dot" /><span><b>Pick up from</b><br /><span className="small">Home · Kakkanad, Kochi</span></span></button>
    <button className="addr"><span className="dot sq" /><span><b>Drop back to</b><br /><span className="small">Same address</span></span></button>
  </>;
}

export function ServiceChips() {
  const { s, a } = useStore();
  return (
    <div className="chips">
      {SERVICES.map(sv => (
        <button key={sv.id} className={`chip ${s.draft.serviceId === sv.id ? "on" : ""}`} onClick={() => a.setDraft({ serviceId: sv.id })}>
          <b>{sv.icon} {sv.name}</b><span>{sv.desc}</span></button>
      ))}
    </div>
  );
}

export function AdBanner() {
  const [ad, setAd] = useStoredImage("l24ad");
  const inp = useRef<HTMLInputElement>(null);
  return <>
    <div className="ad" role="complementary" aria-label="Advertisement">
      {ad ? <img src={ad} alt="Advertisement" /> : <div className="adp"><b>Fresh Mart</b><span>15% off detergents and softeners this week</span></div>}
      <span className="adl">Ad</span>
    </div>
    <div className="row" style={{ gap: 14, margin: "2px 0 4px" }}>
      <button className="ghost" style={{ padding: "4px 0", fontSize: 13 }} onClick={() => inp.current?.click()}>🖼 {ad ? "Change ad image" : "Upload ad image"}</button>
      {ad && <button className="ghost" style={{ padding: "4px 0", fontSize: 13 }} onClick={() => setAd(null)}>Remove</button>}
      <input ref={inp} type="file" accept="image/*" hidden onChange={async e => {
        const f = e.target.files?.[0]; e.target.value = "";
        if (f) try { setAd(await resizeImage(f, 900, 0.8)); } catch {}
      }} />
    </div>
  </>;
}

export function Referral() {
  const { s, a } = useStore();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const c = REFERRAL_CODE;
  const copy = () => { try { navigator.clipboard.writeText(c); } catch {} setCopied(true); setTimeout(() => setCopied(false), 1800); };
  const share = () => {
    const t = "Get 20% off your first wash at Easy Laundry 24. Use my code " + c;
    if (navigator.share) navigator.share({ title: "Easy Laundry 24", text: t }).catch(() => {}); else copy();
  };
  if (s.refJoined) {
    return s.promo?.code === "REFER20"
      ? <div className="ref"><b>✓ REFER20 applied</b><div className="small">20% off your next booking</div></div>
      : <div className="ref"><div className="row"><span style={{ fontSize: 26 }}>🎉</span><div style={{ flex: 1 }}><b>Reward unlocked: 20% off</b><div className="small">Your friend Rahul placed their first order.</div></div></div>
        <button className="mini" style={{ marginTop: 10 }} onClick={() => { a.setPromo({ code: "REFER20", pct: 20, any: true }); router.push("/customer/booking"); }}>Use 20% off now</button></div>;
  }
  return (
    <div className="ref">
      <div className="row"><span style={{ fontSize: 26 }}>🤝</span><div style={{ flex: 1 }}><b>Refer a friend, get 20% off</b><div className="small">Your friend gets 20% off their first wash too.</div></div></div>
      <div className="refc"><code>{c}</code><button className="mini" onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button><button className="mini" onClick={share}>Share</button></div>
      <div className="small" style={{ marginTop: 8 }}>Friends joined: 0 · <button className="ghost" style={{ padding: 0, fontSize: 12 }} onClick={a.setRefJoined}>Demo: friend joined</button></div>
    </div>
  );
}
