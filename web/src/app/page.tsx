"use client";
import { useRouter } from "next/navigation";
import { PaletteDots, ThemeToggle } from "@/components/common";
import { HeroUploadBar, RisingBubbles, useHeroBanner } from "@/components/common/Hero";
import { useStoredImage } from "@/lib/images";
import { CUSTOMER_NAME, PARTNER_NAME } from "@/services/mock-data";

const imgAva = { padding: 0, overflow: "hidden" } as const;
const imgFill = { width: "100%", height: "100%", objectFit: "cover" } as const;

export default function RolePage() {
  const router = useRouter();
  const hb = useHeroBanner();
  const [avC] = useStoredImage("l24avc");
  const [avP] = useStoredImage("l24avp");
  return (
    <div className="screen">
      <div className={`hero rh ${hb.active ? "img" : ""}`} style={hb.style}>
        <RisingBubbles />
        <div className="brand">Easy Laundry <b>24</b></div>
        <ThemeToggle />
        <PaletteDots />
        <h1>Clean clothes, picked up and dropped off.</h1>
        <p>Demo with sample data. Pick a role to see each side of the app.</p>
        <HeroUploadBar hb={hb} />
      </div>
      <div className="sheetup">
        <h2>Continue as</h2>
        <p className="small" style={{ marginBottom: 12 }}>Customers log in with their mobile number.</p>
        <button className="lau" onClick={() => router.push("/login")}>
          <div className="ava" style={avC ? imgAva : undefined}>{avC ? <img src={avC} alt="" style={imgFill} /> : "🧺"}</div>
          <div className="g"><b>Customer</b><div className="small">{CUSTOMER_NAME} · book pickups and track orders</div></div>
        </button>
        <button className="lau" onClick={() => router.push("/partner/dashboard")}>
          <div className="ava" style={avP ? imgAva : undefined}>{avP ? <img src={avP} alt="" style={imgFill} /> : "🏪"}</div>
          <div className="g"><b>Laundry partner</b><div className="small">{PARTNER_NAME} · accept orders and update status</div></div>
        </button>
      </div>
    </div>
  );
}
