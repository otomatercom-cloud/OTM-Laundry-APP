"use client";
/**
 * Phase 2 mock data layer. Every action here becomes an API call in Phase 4
 * (see docs/PHASE1_ANALYSIS.md §4). UI components only call these actions,
 * so swapping the data source does not touch the UI.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { produce, type Draft } from "immer";
import type { Inspection, Job, Machine, PastOrder, Promo, SentOffer, Stage } from "@/types";
import { CLIENTS, CUSTOMER_NAME, LAUNDRIES, OFFER_TEMPLATES, SERVICES, SLOTS, initialJobs, initialMachines, initialOffers, initialOrders } from "@/services/mock-data";
import { estimate } from "@/services/pricing";

export interface BookingDraft { serviceId: number; kg: number; slot: number; laundryId: number; speedId: number; note: string; tags: string[]; photos: string[]; notesOpen: boolean }

export interface AppState {
  draft: BookingDraft;
  promo: Promo | null;
  myJobId: string | null;
  orders: PastOrder[];
  inbox: SentOffer[];
  refJoined: boolean;
  jobs: Job[];
  online: boolean;
  machines: Machine[];
  offers: SentOffer[];
  offerTpl: number;
  offerMsg: string;
  audience: string;
  replied: Record<number, boolean>;
  toast: string;
}

const init = (): AppState => ({
  draft: { serviceId: 0, kg: 4, slot: 0, laundryId: 0, speedId: 0, note: "", tags: [], photos: [], notesOpen: false },
  promo: null, myJobId: null, orders: initialOrders(), inbox: [], refJoined: false,
  jobs: initialJobs(), online: true, machines: initialMachines(), offers: initialOffers(),
  offerTpl: 0, offerMsg: OFFER_TEMPLATES[0].msg, audience: "all", replied: {}, toast: "",
});

export const audienceList = (aud: string) =>
  aud === "all" ? CLIENTS : aud.startsWith("c:") ? CLIENTS.filter(c => c.name === aud.slice(2)) : CLIENTS.filter(c => c.segment === aud);

function useActions(mut: (fn: (d: Draft<AppState>) => void) => void, get: () => AppState) {
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  return useMemo(() => {
    const findJob = (d: Draft<AppState>, id: string) => d.jobs.find(j => j.id === id);
    const toast = (t: string) => {
      mut(d => { d.toast = t; });
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => mut(d => { d.toast = ""; }), 2600);
    };
    return {
      mut, toast,
      // ---- customer ----
      setDraft: (p: Partial<BookingDraft>) => mut(d => { Object.assign(d.draft, p); }),
      toggleNoteTag: (t: string) => mut(d => { const a = d.draft.tags; const i = a.indexOf(t); if (i >= 0) a.splice(i, 1); else a.push(t); }),
      setPromo: (p: Promo | null) => mut(d => { d.promo = p; }),
      book: (): string => {
        const s = get(), dr = s.draft;
        const id = "L24-" + (1050 + s.jobs.length);
        const job: Job = { id, customer: CUSTOMER_NAME, address: "Home · Kakkanad, Kochi", serviceId: dr.serviceId, kg: dr.kg,
          price: estimate(dr.laundryId, dr.serviceId, dr.kg, dr.speedId, s.promo), speedId: dr.speedId, slot: SLOTS[dr.slot], stage: 0,
          distance: LAUNDRIES[dr.laundryId].distance, mine: true, laundryId: dr.laundryId, note: dr.note.trim(), tags: [...dr.tags], photos: [...dr.photos] };
        mut(d => { d.jobs.unshift(job); d.myJobId = id; Object.assign(d.draft, { note: "", tags: [], photos: [], notesOpen: false }); });
        return id;
      },
      cancelMyJob: () => mut(d => { const j = d.myJobId && findJob(d, d.myJobId); if (j) j.stage = -1; d.myJobId = null; }),
      inspReply: (r: 1 | 2) => mut(d => { const j = d.myJobId && findJob(d, d.myJobId); if (j && j.insp) j.insp.resp = r; }),
      dismissOffer: (id: string) => mut(d => { const o = d.inbox.find(x => x.id === id); if (o) o.dismissed = true; }),
      setRefJoined: () => mut(d => { d.refJoined = true; }),
      // ---- partner ----
      setOnline: (v: boolean) => mut(d => { d.online = v; }),
      advanceJob: (id: string) => mut(d => { const j = findJob(d, id); if (j && j.stage >= 0 && j.stage < 5) j.stage = (j.stage + 1) as Stage; }),
      declineJob: (id: string) => mut(d => { const j = findJob(d, id); if (j) { j.stage = -1; if (d.myJobId === id) d.myJobId = null; } }),
      ackNotes: (id: string) => mut(d => { const j = findJob(d, id); if (j) j.notesAck = true; }),
      sendInspection: (id: string, i: Inspection) => { mut(d => { const j = findJob(d, id); if (j) j.insp = { ...i, resp: 0, time: "Just now" }; }); toast("Findings sent to the customer"); },
      clearInspection: (id: string) => { mut(d => { const j = findJob(d, id); if (j) j.insp = { clear: true }; }); toast("Marked as all clear"); },
      pickTemplate: (i: number) => mut(d => { d.offerTpl = i; d.offerMsg = OFFER_TEMPLATES[i].msg; }),
      setOfferMsg: (m: string) => mut(d => { d.offerMsg = m; }),
      setAudience: (a: string) => mut(d => { d.audience = a; }),
      sendOffer: () => {
        const s = get(), T = OFFER_TEMPLATES[s.offerTpl], L = audienceList(s.audience);
        if (!s.offerMsg.trim() || !L.length) return;
        const o: SentOffer = { id: "o" + (s.offers.length + 1), title: T.title, msg: s.offerMsg.trim(), code: T.code, pct: T.pct, count: L.length, time: "Just now" };
        mut(d => { d.offers.unshift(o); if (L.some(c => c.name === CUSTOMER_NAME)) d.inbox.unshift({ ...o }); });
        toast("Offer sent to " + L.length + " client" + (L.length > 1 ? "s" : ""));
      },
      reply: (i: number) => mut(d => { d.replied[i] = true; }),
      // ---- machines ----
      startMachine: (id: string, jobId: string, min: number) => {
        const s = get(), m = s.machines.find(x => x.id === id), j = s.jobs.find(x => x.id === jobId);
        if (!m) return;
        if (j && j.kg > m.cap) { toast("That order is heavier than this machine takes"); return; }
        mut(d => {
          const dm = d.machines.find(x => x.id === id)!;
          Object.assign(dm, { state: "run", job: jobId, dur: min, end: Date.now() + min * 60000 });
          dm.cycles++; dm.usedMin += min;
          const dj = jobId ? findJob(d, jobId) : undefined;
          if (dj && dm.type === "Washer" && dj.stage === 2) dj.stage = 3;
        });
      },
      freeMachine: (id: string) => mut(d => { const m = d.machines.find(x => x.id === id); if (m) { m.state = "free"; m.job = ""; } }),
      toggleMaint: (id: string) => mut(d => { const m = d.machines.find(x => x.id === id); if (m) { m.state = m.state === "maint" ? "free" : "maint"; m.job = ""; } }),
      removeMachine: (id: string) => mut(d => { d.machines = d.machines.filter(x => x.id !== id); }),
      addMachine: (type: Machine["type"], name: string, cap: number) => {
        mut(d => { d.machines.push({ id: "M" + Date.now(), type, name, cap, state: "free", job: "", end: 0, dur: 0, cycles: 0, usedMin: 0 }); });
        toast(name + " added");
      },
    };
  }, [mut, get]);
}

type Actions = ReturnType<typeof useActions>;
const Ctx = createContext<{ s: AppState; a: Actions } | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<AppState>(init);
  const ref = useRef(s);
  useEffect(() => { ref.current = s; }, [s]);
  const mut = useCallback((fn: (d: Draft<AppState>) => void) => setS(prev => { const n = produce(prev, fn); ref.current = n; return n; }), []);
  const get = useCallback(() => ref.current, []);
  const a = useActions(mut, get);
  return <Ctx.Provider value={{ s, a }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside AppStoreProvider");
  return c;
}

export const myJob = (s: AppState) => (s.myJobId ? s.jobs.find(j => j.id === s.myJobId) ?? null : null);
export const hasNotes = (j: Job) => !!(j.note || j.tags?.length || j.photos?.length);
