// Shared DTOs. Shapes mirror the prototype data and the planned Odoo API payloads.

export interface Service { id: number; name: string; desc: string; mult: number; icon: string }
export interface Speed { id: number; name: string; label: string; mult: number; iconPath: string }
export interface Laundry { id: number; name: string; rating: number; distance: string; eta: string; rate: number; tag: string; x: number; y: number }

/** 0 New request · 1 Pickup scheduled · 2 Picked up · 3 Washing · 4 Out for delivery · 5 Delivered · -1 Cancelled/Rejected */
export type Stage = -1 | 0 | 1 | 2 | 3 | 4 | 5;

export interface Inspection {
  tags?: string[]; note?: string; photos?: string[];
  /** 0 awaiting, 1 acknowledged, 2 concern */
  resp?: 0 | 1 | 2; time?: string; clear?: boolean;
}

export interface Job {
  id: string; customer: string; address: string; serviceId: number; kg: number; price: number;
  speedId: number; slot: string; stage: Stage; distance: string; mine?: boolean; laundryId?: number;
  note?: string; tags?: string[]; photos?: string[]; notesAck?: boolean; insp?: Inspection;
}

export interface PastOrder { icon: string; service: string; laundry: string; kg: number; price: number }

export type Segment = "VIP" | "Regular" | "Inactive";
export interface Client { name: string; orders: number; spend: number; daysAgo: number; segment: Segment }

export interface OfferTemplate { title: string; code: string; pct: number; msg: string }
export interface SentOffer { id: string; title: string; msg: string; code: string; pct: number; count: number; time: string; dismissed?: boolean }

export interface Review { name: string; rating: number; text: string; when: string }

export type BookingState = "Delivered" | "In progress" | "Cancelled";
export interface BookingRecord {
  id: string; customer: string; serviceId: number; kg: number; price: number; date: string;
  state: BookingState; rating: number; pay: string; area: string; hours: number;
}

export type MachineType = "Washer" | "Dryer";
export type MachineState = "free" | "run" | "done" | "maint";
export interface Machine {
  id: string; type: MachineType; name: string; cap: number; state: Exclude<MachineState, "done">;
  job: string; end: number; dur: number; cycles: number; usedMin: number;
}

export interface Promo { code: string; pct: number; any?: boolean }
