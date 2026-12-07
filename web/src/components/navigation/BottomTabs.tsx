"use client";
import { usePathname, useRouter } from "next/navigation";
import { PaletteDots } from "@/components/common";
import { useTheme } from "@/contexts/ThemeContext";

/** Customer bottom navigation (prototype `tabs()`), same markup so `.tabs button` styles apply. */
export function BottomTabs() {
  const path = usePathname();
  const router = useRouter();
  const { dark, toggleTheme } = useTheme();
  return (
    <nav className="tabs">
      <button className={path.startsWith("/customer/home") ? "on" : ""} onClick={() => router.push("/customer/home")}><i>🏠</i>Home</button>
      <button className={path.startsWith("/customer/orders") ? "on" : ""} onClick={() => router.push("/customer/orders")}><i>🧾</i>Orders</button>
      <button onClick={() => router.push("/")}><i>🔄</i>Switch role</button>
      <button onClick={toggleTheme}><i>{dark ? "☀️" : "🌙"}</i>{dark ? "Day" : "Night"}</button>
      <PaletteDots />
    </nav>
  );
}
