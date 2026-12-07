"use client";
import { usePathname, useRouter } from "next/navigation";
import { Icon, PaletteDots, ProfilePic, ShopIcon, Toast } from "@/components/common";
import { useStore, type AppState } from "@/contexts/AppStore";
import { useTheme } from "@/contexts/ThemeContext";
import { PARTNER_NAME } from "@/services/mock-data";
import type { Job } from "@/types";

export const ICO: Record<string, string> = {
  mach: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 7h.01M11 7h.01"/>',
  dash: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14h3"/>',
  orders: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  clients: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 3-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.4c2.2.8 3.5 2.7 3.5 5.6"/>',
  offers: '<path d="M3 11v3l12 5V6z"/><path d="M15 9.5c2 .5 3.5 1.5 3.5 2.5s-1.5 2-3.5 2.5M6 15l1.5 5"/>',
  reviews: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',
};

const VIEWS: [string, string, string][] = [
  ["dash", "Home", "dashboard"], ["book", "Bookings", "bookings"], ["orders", "Orders", "orders"], ["mach", "Machines", "machines"],
  ["clients", "Clients", "clients"], ["offers", "Offers", "offers"], ["reviews", "Reviews", "reviews"],
];

export type JobFilter = "new" | "active" | "done";
export const jobMatch = (k: JobFilter, j: Job) => (k === "new" ? j.stage === 0 : k === "active" ? j.stage > 0 && j.stage < 5 : j.stage === 5);
export const liveJobs = (s: AppState) => s.jobs.filter(j => j.stage >= 0);
export const jobCount = (s: AppState, k: JobFilter) => liveJobs(s).filter(j => jobMatch(k, j)).length;

export function PartnerShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { s, a } = useStore();
  const { dark, toggleTheme } = useTheme();
  const seg = path.split("/")[2] ?? "dashboard";
  const view = VIEWS.find(v => v[2] === seg)?.[0] ?? "dash";
  const nNew = jobCount(s, "new"), nAct = jobCount(s, "active");
  const earn = liveJobs(s).filter(j => j.stage === 5).reduce((t, j) => t + j.price, 0);

  return (
    <div className="screen pt">
      <header className="abar">
        <div className="ab1"><ShopIcon /><b>Easy Laundry <span>24</span></b></div>
        <div className="ab2"><span className={`od ${s.online ? "on" : ""}`} />{s.online ? "Online" : "Offline"} · Partner</div>
      </header>
      <nav className="dock" aria-label="Partner menu">
        {VIEWS.map(([k, l, r]) => (
          <button key={k} className={view === k ? "on" : ""} title={l} aria-label={l} aria-current={view === k} onClick={() => router.push(`/partner/${r}`)}>
            <Icon path={ICO[k]} /><span>{l}</span>{k === "orders" && nNew > 0 && <em className="bdg">{nNew}</em>}
          </button>
        ))}
      </nav>
      <div className="panel" style={{ margin: 0, borderRadius: 0, boxShadow: "none", paddingTop: 18 }}>
        <div className="phead">
          <div className="row">
            <ProfilePic k="P" />
            <div><h3>{PARTNER_NAME}</h3><div style={{ fontSize: 13, opacity: 0.9 }}>Kakkanad, Kochi · ★ 4.8</div></div>
            <button className={`sw ${s.online ? "on" : ""}`} role="switch" aria-checked={s.online} onClick={() => a.setOnline(!s.online)}>{s.online ? "Online" : "Offline"}</button>
          </div>
          <div className="stats"><div><b>{nNew}</b>New</div><div><b>{nAct}</b>In progress</div><div><b>₹{earn}</b>Earned today</div></div>
        </div>
        <div className={`pg pg-${view}`}>{children}</div>
      </div>
      <nav className="bbar">
        <button onClick={() => router.push("/")}>🔄 Switch role</button>
        <button onClick={toggleTheme}>{dark ? "☀️ Day mode" : "🌙 Night mode"}</button>
        <PaletteDots />
      </nav>
      <Toast />
    </div>
  );
}
