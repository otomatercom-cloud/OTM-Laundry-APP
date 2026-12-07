"use client";
import { useRouter } from "next/navigation";
import { LaundryList, NotesBox, SpeedTiles, TimeSlots, WeightStepper } from "@/components/booking";
import { useStore } from "@/contexts/AppStore";
import { useTheme } from "@/contexts/ThemeContext";
import { LAUNDRIES, SERVICES } from "@/services/mock-data";
import { estimate, promoApplies } from "@/services/pricing";

export default function BookingPage() {
  const router = useRouter();
  const { s, a } = useStore();
  const { dark, toggleTheme } = useTheme();
  const d = s.draft;
  const total = estimate(d.laundryId, d.serviceId, d.kg, d.speedId, s.promo);
  return (
    <div className="screen">
      <div className="panel" style={{ margin: 0, borderRadius: 0, boxShadow: "none", paddingTop: 10 }}>
        <div className="bar">
          <button aria-label="Back" onClick={() => router.push("/customer/home")}>←</button>
          <b>Nearby laundries</b>
          <button aria-label="Switch day and night mode" onClick={toggleTheme}>{dark ? "☀️" : "🌙"}</button>
        </div>
        <div className="cols">
          <div>
            <h2 style={{ marginTop: 12 }}>{SERVICES[d.serviceId].name}</h2>
            <SpeedTiles />
            <NotesBox />
            <WeightStepper />
            <TimeSlots />
          </div>
          <div><LaundryList /></div>
        </div>
      </div>
      <div className="foot">
        <button className="btn" onClick={() => { const id = a.book(); router.push(`/customer/tracking/${id}`); }}>
          Book with {LAUNDRIES[d.laundryId].name} · ₹{total}
        </button>
        <div className="small" style={{ textAlign: "center", marginTop: 6 }}>
          {promoApplies(s.promo, d.laundryId) ? `Offer ${s.promo!.code} applied: ${s.promo!.pct}% off` : "Free pickup and drop · Pay after delivery"}
        </div>
      </div>
    </div>
  );
}
