"use client";
import { use } from "react";
import { useRouter } from "next/navigation";
import { InspectionCard, NotesStatus, Timeline, TrackingMap } from "@/components/tracking";
import { useStore } from "@/contexts/AppStore";
import { useTheme } from "@/contexts/ThemeContext";
import { LAUNDRIES, SERVICES, SPEEDS, STAGE_CUSTOMER, STAGE_PILL } from "@/services/mock-data";

const DEMO = (process.env.NEXT_PUBLIC_DATA_SOURCE ?? "mock") === "mock";

export default function TrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { s, a } = useStore();
  const { dark, toggleTheme } = useTheme();
  const j = s.jobs.find(x => x.id === id);

  if (!j || j.stage < 0) {
    return (
      <div className="screen"><div className="panel" style={{ margin: 0, borderRadius: 0, boxShadow: "none", paddingTop: 30 }}>
        <h2>{j ? "Order cancelled" : "Order not found"}</h2>
        <button className="btn" onClick={() => router.push("/customer/home")}>Back to home</button>
      </div></div>
    );
  }

  const st = j.stage, l = LAUNDRIES[j.laundryId ?? 0];
  return (
    <div className="screen">
      <TrackingMap stage={st} laundryName={l.name} pill={STAGE_PILL[st]} />
      <div className="panel">
        <h2>{STAGE_CUSTOMER[st]}</h2>
        <p className="small">{SERVICES[j.serviceId].name} · {SPEEDS[j.speedId].name} · {j.kg} kg · ₹{j.price}</p>
        <NotesStatus j={j} />
        <InspectionCard j={j} />
        <div className="trip">
          <div className={`${st >= 1 && st <= 2 ? "on" : ""} ${st >= 3 ? "done" : ""}`}><b>{st >= 3 ? "✓ " : ""}Pickup</b>Home → {l.name}</div>
          <div className={st >= 4 ? "on" : ""}><b>{st >= 5 ? "✓ " : ""}Drop</b>{l.name} → Home</div>
        </div>
        {st >= 1 && st < 5 && (
          <div className="card" style={{ marginTop: 12 }}><div className="ava">R</div><div><b>Rahul K.</b><div className="small">★ 4.9 · KL 07 AB 4821</div></div><span className="code" title="Share at pickup">4827</span></div>
        )}
        <Timeline steps={STAGE_CUSTOMER} stage={st} />
        {st === 0 && <>
          <p className="small">Waiting for the laundry to accept. Switch to the partner view to accept it, or use the demo button.</p>
          <button className="ghost" onClick={() => { a.cancelMyJob(); router.push("/customer/home"); }}>Cancel request</button>
        </>}
        <button className="ghost" onClick={() => router.push("/")}>View as laundry partner</button>
        <button className="ghost" onClick={toggleTheme}>{dark ? "☀️ Day mode" : "🌙 Night mode"}</button>
        {st === 5 && <button className="btn" onClick={() => router.push(`/customer/rate/${j.id}`)}>Rate your order</button>}
      </div>
      {DEMO && st < 5 && <button className="demo" onClick={() => a.advanceJob(j.id)}>Demo: next step</button>}
    </div>
  );
}
