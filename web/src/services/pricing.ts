// Display-only estimate. In Phase 4 the authoritative price comes from Odoo (/api/v1/customer/quote).
import { LAUNDRIES, SERVICES, SPEEDS } from "./mock-data";
import type { Promo } from "@/types";

export const promoApplies = (promo: Promo | null, laundryId: number) => !!promo && (promo.any || laundryId === 0);

export function estimate(laundryId: number, serviceId: number, kg: number, speedId = 0, promo: Promo | null = null) {
  const base = LAUNDRIES[laundryId].rate * SERVICES[serviceId].mult * kg * SPEEDS[speedId].mult;
  return Math.round(base * (promoApplies(promo, laundryId) ? 1 - promo!.pct / 100 : 1));
}

export const inr = (v: number) => "₹" + v.toLocaleString("en-IN");
export const stars = (r: number) => "★".repeat(r) + "☆".repeat(5 - r);
