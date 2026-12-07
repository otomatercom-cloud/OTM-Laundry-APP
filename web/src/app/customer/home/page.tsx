"use client";
import { useRouter } from "next/navigation";
import { ActiveOrder, AdBanner, AddressRows, Greeting, OfferInbox, PromoBanner, Referral, ServiceChips } from "@/components/customer";
import { BottomTabs } from "@/components/navigation/BottomTabs";

export default function CustomerHome() {
  const router = useRouter();
  return (
    <div className="screen">
      <div className="panel" style={{ margin: 0, borderRadius: 0, boxShadow: "none", paddingTop: 16 }}>
        <Greeting />
        <PromoBanner />
        <div className="cols">
          <div>
            <OfferInbox />
            <ActiveOrder />
            <h2>What needs washing?</h2>
            <AddressRows />
            <ServiceChips />
            <button className="btn" onClick={() => router.push("/customer/booking")}>Find nearby laundries</button>
          </div>
          <div><AdBanner /><Referral /></div>
        </div>
      </div>
      <BottomTabs />
    </div>
  );
}
