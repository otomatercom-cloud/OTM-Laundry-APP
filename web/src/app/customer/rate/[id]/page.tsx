"use client";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/contexts/AppStore";
import { LAUNDRIES, SERVICES } from "@/services/mock-data";

export default function RatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { s, a } = useStore();
  const [rating, setRating] = useState(0);
  const j = s.jobs.find(x => x.id === id);
  const l = LAUNDRIES[j?.laundryId ?? 0];

  const submit = () => {
    if (j) {
      const sv = SERVICES[j.serviceId];
      a.mut(d => { d.orders.unshift({ icon: sv.icon, service: sv.name, laundry: l.name, kg: j.kg, price: j.price }); });
    }
    router.push("/customer/orders");
  };

  return (
    <div className="screen">
      <div className="hero" style={{ padding: "60px 24px 50px", textAlign: "center" }}>
        <div style={{ fontSize: 54 }}>✨</div>
        <h1 style={{ margin: "10px auto" }}>Fresh and folded!</h1>
        <p style={{ margin: "auto" }}>Your clothes from {l.name} are home.</p>
      </div>
      <div className="sheetup" style={{ textAlign: "center" }}>
        <h2>How was it?</h2>
        <div className="stars">
          {[1, 2, 3, 4, 5].map(i => <button key={i} aria-label={`${i} stars`} className={rating >= i ? "on" : ""} onClick={() => setRating(i)}>★</button>)}
        </div>
        <div className="card"><b>Total paid</b><b style={{ marginLeft: "auto" }}>₹{j?.price ?? 0}</b></div>
        <button className="btn" disabled={!rating} onClick={submit}>Submit and finish</button>
      </div>
    </div>
  );
}
