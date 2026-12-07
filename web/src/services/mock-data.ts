// Phase 2 demo data, copied from the prototype. Replaced by Odoo records in Phase 4.
import type { BookingRecord, Client, Job, Laundry, Machine, OfferTemplate, PastOrder, Review, Service, Speed, SentOffer } from "@/types";

export const SERVICES: Service[] = [
  { id: 0, name: "Wash & fold", desc: "Washed, dried, folded", mult: 1, icon: "🧺" },
  { id: 1, name: "Wash & iron", desc: "Crisp and ready to wear", mult: 1.4, icon: "👔" },
  { id: 2, name: "Dry clean", desc: "Suits, sarees, woollens", mult: 3, icon: "🧥" },
  { id: 3, name: "Iron only", desc: "Steam pressed", mult: 0.4, icon: "♨️" },
];

export const SPEEDS: Speed[] = [
  { id: 0, name: "Standard", label: "Ready in 48 h", mult: 1, iconPath: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
  { id: 1, name: "Express", label: "Same day, 12 h", mult: 1.5, iconPath: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>' },
  { id: 2, name: "Super Express", label: "Within 4–6 h", mult: 2.2, iconPath: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/><path d="M20 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>' },
];

export const LAUNDRIES: Laundry[] = [
  { id: 0, name: "Bubble Brook Laundry", rating: 4.8, distance: "0.8 km", eta: "10 min", rate: 48, tag: "Fastest", x: 95, y: 100 },
  { id: 1, name: "Fresh Fold Express", rating: 4.6, distance: "1.4 km", eta: "18 min", rate: 42, tag: "Best price", x: 305, y: 105 },
  { id: 2, name: "Blue Wave Cleaners", rating: 4.9, distance: "2.1 km", eta: "25 min", rate: 55, tag: "", x: 290, y: 205 },
  { id: 3, name: "Spin & Shine", rating: 4.4, distance: "2.6 km", eta: "30 min", rate: 39, tag: "", x: 100, y: 200 },
];

export const SLOTS = ["Pick up now", "Today 6 – 8 pm", "Tomorrow 8 – 10 am", "Tomorrow 6 – 8 pm"];
export const STAGE_CUSTOMER = ["Finding your laundry partner", "Partner is on the way to you", "Clothes picked up", "Washing and drying", "Out for delivery", "Delivered"];
export const STAGE_PILL = ["Finding a partner", "Pickup in 8 min", "Heading to laundry", "Washing at laundry", "Drop in 9 min", "Delivered"];
export const STAGE_PARTNER = ["New request", "Pickup scheduled", "Picked up", "Washing", "Out for delivery", "Delivered"];
export const STAGE_ACTION = ["Accept order", "Mark picked up", "Start washing", "Out for delivery", "Mark delivered"];

export const NOTE_TAGS = ["Existing stain", "Loose button", "Small tear", "Colour may bleed", "Delicate fabric", "Handle with care"];
export const INSPECT_TAGS = ["Stain found", "Damage found", "Colour fading", "Missing button", "Loose stitching", "Torn fabric"];
export const INSPECT_RESP = ["Awaiting customer reply", "Customer acknowledged ✓", "Customer raised a concern"];

const jp = (s: number, kg: number) => Math.round(LAUNDRIES[0].rate * SERVICES[s].mult * kg);

export const initialJobs = (): Job[] => [
  { id: "L24-1042", customer: "Rohit Nair", address: "Infopark Road, Kakkanad", serviceId: 0, kg: 6, price: jp(0, 6), speedId: 0, slot: "Pick up now", stage: 0, distance: "0.9 km",
    tags: ["Existing stain", "Delicate fabric"], note: "White shirt has a faint ink mark on the cuff." },
  { id: "L24-1041", customer: "Meera Joseph", address: "Edappally, Kochi", serviceId: 1, kg: 3, price: jp(1, 3), speedId: 0, slot: "Today 6 – 8 pm", stage: 3, distance: "2.3 km",
    insp: { tags: ["Stain found"], note: "Light oil stain on the kurta sleeve. Pre-treated before washing.", photos: [], resp: 1, time: "Today" } },
  { id: "L24-1039", customer: "Arjun Das", address: "Palarivattom, Kochi", serviceId: 2, kg: 2, price: jp(2, 2), speedId: 0, slot: "Today 8 – 10 am", stage: 4, distance: "3.1 km" },
  { id: "L24-1036", customer: "Sana Fathima", address: "Thrikkakara, Kochi", serviceId: 1, kg: 4, price: jp(1, 4), speedId: 0, slot: "Yesterday 6 – 8 pm", stage: 5, distance: "1.6 km" },
];

export const initialOrders = (): PastOrder[] => [
  { icon: "🧺", service: "Wash & fold", laundry: "Fresh Fold Express", kg: 5, price: 210 },
  { icon: "🧥", service: "Dry clean", laundry: "Blue Wave Cleaners", kg: 2, price: 330 },
  { icon: "👔", service: "Wash & iron", laundry: "Bubble Brook Laundry", kg: 3, price: 202 },
];

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DAILY = { orders: [14, 18, 12, 21, 19, 26, 17], kg: [62, 81, 54, 95, 88, 120, 74], rev: [3100, 4050, 2700, 4900, 4400, 6200, 3800] };
export const KPIS: [string, string, string, boolean][] = [["On-time pickup", "94%", "2%", true], ["Avg turnaround", "18 h", "1.5 h faster", true], ["Repeat clients", "68%", "5%", true], ["Acceptance", "91%", "1%", false]];
export const MIX: [string, number][] = [["Wash & fold", 46], ["Wash & iron", 28], ["Dry clean", 16], ["Iron only", 10]];

export const CLIENTS: Client[] = [
  { name: "Dev Krishnan", orders: 11, spend: 4380, daysAgo: 2, segment: "VIP" },
  { name: "Rohit Nair", orders: 9, spend: 3120, daysAgo: 0, segment: "VIP" },
  { name: "Meera Joseph", orders: 6, spend: 1860, daysAgo: 1, segment: "Regular" },
  { name: "Arjun Das", orders: 4, spend: 1240, daysAgo: 3, segment: "Regular" },
  { name: "Anjali Menon", orders: 3, spend: 412, daysAgo: 5, segment: "Regular" },
  { name: "Sana Fathima", orders: 2, spend: 610, daysAgo: 2, segment: "Regular" },
  { name: "Joseph Mathew", orders: 3, spend: 560, daysAgo: 62, segment: "Inactive" },
  { name: "Nimmi Paul", orders: 1, spend: 180, daysAgo: 45, segment: "Inactive" },
];

export const OFFER_TEMPLATES: OfferTemplate[] = [
  { title: "20% off Wash & fold", code: "BB20", pct: 20, msg: "Enjoy 20% off Wash & fold this week at Bubble Brook Laundry. Use code BB20." },
  { title: "Weekend free pickup", code: "FREEPICK", pct: 0, msg: "Free pickup and drop all weekend. Book now with code FREEPICK." },
  { title: "We miss you: 15% off", code: "COMEBACK", pct: 15, msg: "It’s been a while! Come back for 15% off your next wash. Code COMEBACK." },
  { title: "Refer a friend: 20% off", code: "REFER20", pct: 20, msg: "Refer a friend to Easy Laundry 24 and you both get 20% off. Share your code!" },
  { title: "Custom message", code: "", pct: 0, msg: "" },
];

export const initialOffers = (): SentOffer[] => [
  { id: "o0", title: "Festive 10% off", msg: "Festive offer: 10% off all services this week.", code: "FEST10", pct: 10, count: 8, time: "2 weeks ago" },
];

export const REVIEWS: Review[] = [
  { name: "Meera Joseph", rating: 5, text: "Pickup was right on time and everything came back neatly folded.", when: "2 days ago" },
  { name: "Dev Krishnan", rating: 5, text: "Best dry cleaning in Kakkanad. My sarees look brand new.", when: "4 days ago" },
  { name: "Arjun Das", rating: 4, text: "Great service, delivery was a little late once.", when: "1 week ago" },
  { name: "Sana Fathima", rating: 3, text: "Good wash but a bit pricey for ironing.", when: "2 weeks ago" },
];
export const REVIEW_DIST = [78, 15, 5, 1, 1];
export const REVIEW_TAGS: [string, number][] = [["Punctual", 64], ["Fresh smell", 52], ["Well folded", 47], ["Pricey", 6]];

export const AREAS = ["Kakkanad", "Edappally", "Palarivattom", "Thrikkakara", "Infopark Rd"];

/** Same seeded generator as the prototype, so the Bookings view shows identical rows. */
export const BOOKINGS: BookingRecord[] = (() => {
  const cs = CLIENTS.map(c => c.name), py = ["UPI", "Cash", "Card"],
    dt = ["Today", "Yesterday", "2 days ago", "3 days ago", "4 days ago", "5 days ago", "6 days ago", "1 week ago", "8 days ago", "9 days ago"];
  let r = 7;
  const q = (n: number) => (r = (r * 9301 + 49297) % 233280) % n;
  return Array.from({ length: 24 }, (_, i) => {
    const s = q(4), kg = s === 2 ? 1 + q(3) : 2 + q(8), st: BookingRecord["state"] = q(12) === 0 ? "Cancelled" : i < 2 ? "In progress" : "Delivered";
    return { id: "L24-" + (1041 - i), customer: cs[q(cs.length)], serviceId: s, kg, price: Math.round(48 * SERVICES[s].mult * kg),
      date: dt[Math.floor((i * dt.length) / 24)], state: st, rating: st === "Delivered" ? 3 + q(3) : 0, pay: py[q(3)], area: AREAS[q(5)], hours: st === "Delivered" ? 12 + q(24) : 0 };
  });
})();

export const initialMachines = (): Machine[] => {
  const nm = (t: "Washer" | "Dryer", n: number, cap: number, st: Machine["state"], job: string, left: number, dur: number, cyc: number, used: number): Machine =>
    ({ id: "M" + n + t[0], type: t, name: t + " " + n, cap, state: st, job, end: Date.now() + left * 60000, dur, cycles: cyc, usedMin: used });
  return [nm("Washer", 1, 10, "run", "L24-1041", 18, 45, 5, 225), nm("Washer", 2, 10, "run", "", 30, 60, 4, 200), nm("Washer", 3, 12, "run", "", 12, 45, 6, 270),
    nm("Washer", 4, 12, "free", "", 0, 0, 3, 135), nm("Dryer", 1, 12, "run", "", 22, 40, 4, 160), nm("Dryer", 2, 12, "run", "", 9, 40, 5, 200), nm("Dryer", 3, 15, "free", "", 0, 0, 2, 80)];
};

export const CUSTOMER_NAME = "Anjali Menon";
export const PARTNER_NAME = "Bubble Brook Laundry";
export const REFERRAL_CODE = "ANJALI20";
