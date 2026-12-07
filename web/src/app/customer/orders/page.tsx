"use client";
import { useStore } from "@/contexts/AppStore";
import { BottomTabs } from "@/components/navigation/BottomTabs";

export default function CustomerOrders() {
  const { s } = useStore();
  return (
    <div className="screen">
      <div className="panel" style={{ margin: 0, borderRadius: 0, boxShadow: "none", paddingTop: 30 }}>
        <h2>Your orders</h2>
        {s.orders.length ? s.orders.map((o, i) => (
          <div className="card" key={i}><div className="ava">{o.icon}</div><div><b>{o.service}</b><div className="small">{o.laundry} · {o.kg} kg</div></div><b style={{ marginLeft: "auto" }}>₹{o.price}</b></div>
        )) : <div className="empty">No orders yet.<br />Book your first pickup from Home.</div>}
      </div>
      <BottomTabs />
    </div>
  );
}
