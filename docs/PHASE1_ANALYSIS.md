# Easy Laundry 24 — Phase 1: Prototype Analysis & Migration Architecture

Source: `docs/prototype/easy-laundry-24.html` (single file, 515 lines: ~270 lines CSS, ~235 lines vanilla JS, string-template rendering into `<main id="app" class="phone">`).

---

## 1. Screen inventory

The prototype is a state machine: `S.scr` picks the screen, `render()` rebuilds `#app.innerHTML`.

| # | Screen (`S.scr`) | Function | Role | Purpose |
|---|---|---|---|---|
| 1 | `role` | `roleScr()` | Demo | Hero with rising bubbles, brand, theme toggle, palette picker, banner upload/reset, "Continue as Customer / Laundry partner" |
| 2 | `login` (`step=phone`) | `login()` | Customer | +91 mobile field (10 digits), "Send code" |
| 3 | `login` (`step=otp`) | `login()` + `otpIn()` | Customer | 4-box OTP, auto-advance, "Verify and continue", "Change number" |
| 4 | `home` (`tab=home`) | `home()` | Customer | Greeting + profile pic, promo banner, offer inbox, active order card, pickup/drop address, 4 service chips, "Find nearby laundries", ad banner, referral card, bottom tabs |
| 5 | `home` (`tab=orders`) | `home()` | Customer | Past orders list (icon, service, laundry, kg, ₹) |
| 6 | `pick` | `pick()` | Customer | Back bar, service title, speed tiles, notes & damage (tags, text, ≤3 photos), weight stepper (1–25 kg), time slots, laundry list with price/tag/rating/distance/ETA, footer "Book with X · ₹Y" + promo line |
| 7 | `track` | `track()` | Customer | Map with route, rider, pins, status pills; stage title, summary, notes status, inspection card (OK / concern), trip pickup/drop tiles, rider card with 4-digit handover code, 6-stage timeline, cancel, rate button, demo "next step" |
| 8 | `rate` | `rate()` | Customer | Hero "Fresh and folded!", 5 stars, total paid, "Submit and finish" |
| 9 | `partner` / `dash` | `pDash()` | Partner | Daily wash bar chart (orders/kg/revenue toggle, day select), daily target bar, KPI tiles (on-time, turnaround, repeat, acceptance), service mix, machines summary |
| 10 | `partner` / `book` | `pBookings()` | Partner | Status chips, service + sort selects, search, KPIs (bookings, revenue, avg order, avg weight, cancelled %, avg rating), by-service and top-area bars, expandable booking rows with facts + timeline + "Send offer" |
| 11 | `partner` / `orders` | `pOrders()` | Partner | New / In progress / Completed tabs with counts, job cards (customer, ref, distance, service, kg, slot, speed, address, notes warning with "I have read the notes", inspection report / all-clear, Decline / next-action button). Offline empty state |
| 12 | `partner` / `mach` | `pMach()` | Partner | KPIs (engaged, utilisation, cycles), machine hours, add machine (type, name, capacity), machine cards (free → load order + minutes → start; running progress + stop; finished → unload; maintenance; remove; daily cycles/hours bar). Auto-refresh 15 s |
| 13 | `partner` / `clients` | `pClients()` | Partner | Segment chips All/VIP/Regular/Inactive, client rows (orders, spend, last order), "Offer" shortcut |
| 14 | `partner` / `offers` | `pOffers()` | Partner | 5 templates, audience chips (All/VIP/Regular/Inactive/single client), message textarea, live preview, send, sent-offer history (sent / opened) |
| 15 | `partner` / `reviews` | `pReviews()` | Partner | Average + count, 5→1 distribution, tag counts, review list, Reply |

Partner shell (all partner sub-views): gradient app bar `.abar` (logo, online dot), floating glass **dock** `.dock` (Home, Bookings, Orders, Machines, Clients, Offers, Reviews; badge on Orders = new count; hover magnify + tooltip), header card `.phead` (profile pic, name, area, rating, Online/Offline switch, New / In progress / Earned today), bottom bar `.bbar` (Switch role, Day/Night, palette), toast.

Dead code: `partnerOld()`, `mapSVG0()`, `gmap()` (Google-style map with zoom/drag/search, currently not called by any screen) — **keep `gmap` as the base for the real map component** (zoom, locate, drag, search pill, chips).

## 2. Navigation

* Customer bottom tabs `.tabs`: Home, Orders, Switch role, Day/Night, palette dots.
* Partner dock: dash, book, orders, mach, clients, offers, reviews.
* Flow: role → home → pick → (book) → track → rate → home/orders. Offer inbox "Use offer" → pick with promo. Referral "Use 20% off" → pick with promo. Clients/Bookings "Offer" → offers with audience preselected.
* Production: `role` screen becomes the landing page; "Switch role" is removed for real users (a user has one role; partner login goes to `/partner`).

## 3. Design tokens (preserve exactly)

Base (Ocean, light): `--blue #1f7fe0`, `--blue2 #1666bf`, `--sky #eaf4ff`, `--line #d9e8f8`, `--bg #fff`, `--surf #f3f8fe`, `--ink #0f2a4a`, `--mute #56708e`, `--red #a6d12b` (lime accent, misnamed), `--ok #12a150`, map tokens `--map/--map1/--map2/--blk`, Google-style map tokens `--gl --gw --gp --gr --gc --gm --gmc --gb --gt`, glass `--glass --glassb`.

Palette layer (`html[data-pal]`): `--acc / --acc2 / --accd`
* ocean `#1f7fe0 / #e4f47f / #1666bf`
* berry `#6a4fe0 / #ff8ab8 / #4a35b8`
* mint `#0f9d8a / #ffd84d / #0a7466`

Derived via `color-mix`: `--blue --blue2 --red --grad --hg --hg2 --on --onb --lon --lonb --avabg --avafg --tagbg --tagfg --page`.

Theme: `html[data-theme=dark|light]`, fallback `prefers-color-scheme`. Dark overrides `--bg #0a1a33`, `--surf #12274a`, `--ink #eaf2ff`, etc.

Font: Outfit 400–800. Radii 14/16/20/24/28/32, pill 999. Shadow `rgba(10,60,160,.2–.28)`.

Breakpoints: ≤380, ≤500 (full-screen phone), 501–899 (640px card), ≥900 (desktop grid: panel 400–480px + map; `.cols` two columns; `.pg-dash/.pg-orders/.pg-mach` 2-col grid), `max-height:660`, `hover:hover` (dock magnify), `prefers-reduced-motion`.

Animations: `rise`, `pulse`, `bup` (hero bubbles), dock spring transitions, rider `transition:transform 1s`.

**Bug to fix while migrating:** theme (`data-theme`) is not persisted (only palette is). Spec requires persistence → store both in `localStorage` + cookie so SSR renders the right theme with no flash.

## 4. Interaction inventory (JS → React)

| Prototype function | Behaviour | Production replacement |
|---|---|---|
| `go(scr,o)` / `render()` | screen switch + full re-render | App Router routes + React state |
| `toggleTheme`, `setPal`, `isDark` | theme/palette on `<html>` | `ThemeProvider` context, cookie + localStorage, pre-hydration script |
| `otpIn` | auto-advance OTP boxes | `OtpInput` component; real `/auth/otp/send` + `/auth/otp/verify` |
| `price()` | partnerRate × serviceMult × kg × speedMult × promo | **Backend only** (`laundry.booking._compute_price`); frontend shows server quote from `/quote` |
| `pickL`, `zoom`, `locate`, `bindMap` drag | map interaction | `<LaundryMap>` (Google Maps JS API, key from env), same pill/zoom/locate overlay styling |
| `book()` | push job to memory | `POST /api/customer/bookings` (idempotency key) |
| track `setInterval` 6 s auto-advance, "Demo: next step" | fake progress | **Removed.** Poll `GET /bookings/:id` every 10 s (SSE later) |
| `cancelJob` | cancel | `POST /bookings/:id/cancel` (only stage New/Scheduled) |
| `jobAct`, `jobNo` | partner advance / decline | `POST /partner/bookings/:id/{accept,decline,advance}` with server-side state machine |
| notes ack ("I have read the notes") | blocks Accept until read | `notes_ack` field; accept refused by server if notes exist and not acknowledged |
| `sendInsp`, `clearInsp`, `inspReply` | inspection findings, customer reply | `laundry.inspection` model + endpoints |
| `startM/finishM/maintM/rmM/addM` | machine lifecycle | `laundry.machine` + `laundry.machine.cycle`; one running cycle per booking enforced; washer start moves booking Picked up → Washing |
| `sendOffer`, `audList`, `pickTp` | push offer | `laundry.offer` + recipients + notifications |
| inbox `useOffer`, `dismissOffer` | customer offers | `laundry.notification` (type offer) |
| `copyRef`, `shareRef`, referral demo | referral | `laundry.referral`, per-customer code, reward coupon on friend's first delivered order |
| `upBanner`, `upAd`, `upPf` (canvas resize → dataURL → localStorage) | images | Upload to Odoo `ir.attachment` (size/MIME validated), client-side resize kept |
| `toast` | toast | `<Toast>` context |

## 5. Screen → Next.js component mapping

```
web/src/
  app/
    page.tsx                      ← role/landing (roleScr)
    login/page.tsx                ← login (phone + otp steps)
    customer/
      layout.tsx                  ← CustomerShell + BottomTabs
      home/page.tsx               ← home tab
      orders/page.tsx             ← orders tab (+ filters All/Active/Completed/Cancelled)
      orders/[id]/page.tsx        ← booking details
      booking/page.tsx            ← pick
      tracking/[id]/page.tsx      ← track
      rate/[id]/page.tsx          ← rate
      profile/page.tsx            ← profile + addresses (new, same styling)
    partner/
      layout.tsx                  ← AppBar + Dock + PartnerHeader + BottomBar
      dashboard/ bookings/ orders/ machines/ clients/ offers/ reviews/  page.tsx
    api/[...path]/route.ts        ← BFF proxy to Odoo (server-only secrets)
  components/
    common/      Button, GhostButton, Mini, Chip, Slot, Card, Card2, Status, Tag, Ava, ProfilePic, Toast, Empty, Kpis, BarMeter, PhotoPicker, Stars, Hero, Bubbles, SheetUp
    navigation/  BottomTabs, Dock, AppBar, BottomBar, BackBar
    customer/    Greeting, PromoBanner, AdBanner, OfferInbox, ActiveOrder, AddressRow, ServiceChips, Referral
    booking/     SpeedTiles, NotesBox, WeightStepper, TimeSlots, LaundryList, LaundryRow, BookFooter
    tracking/    Timeline, TripTiles, RiderCard, InspectionCard, NotesStatus
    partner/     PartnerHeader, JobCard, JobNotes, JobInspection, DailyWashChart, KpiGrid, ServiceMix, MachineSummary, BookingRow, BookingDetail, MachineCard, AddMachine, ClientRow, OfferComposer, SentOffers, ReviewSummary, ReviewItem
    maps/        LaundryMap (gmap), TrackingMap (track), MapPin, ShopPin
    forms/       PhoneField, OtpInput, Select, Search, Textarea
  contexts/  ThemeContext, AuthContext, ToastContext
  services/  api.ts auth.ts booking.ts partner.ts customer.ts
  hooks/     usePolling, useBooking, usePartnerJobs, useMachines
  types/     odoo.ts (shared DTOs)
  styles/    tokens.css (all :root vars, palettes, dark), base.css, components.css (original class names kept 1:1)
```

CSS strategy: copy the prototype CSS **verbatim** into `styles/` (split by section, class names unchanged) and render the same markup in JSX. No Tailwind, no UI kit. This is the fastest way to a pixel match.

## 6. Feature → Odoo model mapping (`odoo/addons/easy_laundry`)

| Feature | Model | Key fields |
|---|---|---|
| Customers | `res.partner` (+ `laundry_is_customer`, `laundry_segment` computed VIP/Regular/Inactive, `referral_code`) + `res.users` (portal) | mobile unique, image_1920 |
| Addresses | `laundry.address` | customer_id, label, street, lat, lng, is_default |
| OTP | `laundry.otp` | mobile, code_hash, expires_at, attempts, consumed |
| API session | `laundry.api.token` | user_id, token_hash, expires_at, revoked |
| Laundry partner | `laundry.partner` | name, user_ids, contact, mobile, email, address, lat, lng, service_area_km, opening hours, base_rate_per_kg, rating (computed), is_online, state (draft/verified/suspended), service_ids, image |
| Service | `laundry.service` | name, description, icon, image, price_multiplier (1/1.4/3/0.4), price_method (per_kg / per_item), min_kg, max_kg, active, sequence |
| Partner price override | `laundry.partner.service` | partner_id, service_id, rate_per_kg, available |
| Delivery speed | `laundry.speed` | name, hours_label, multiplier (1/1.5/2.2), active |
| Time slot | `laundry.time.slot` | name, start/end hour, day_offset |
| Booking | `laundry.booking` (mail.thread) | name (sequence L24-xxxx), customer_id, partner_id, pickup/delivery address, service_id, speed_id, weight, slot, pickup_date, delivery_date, amount_estimated, discount, amount_final, coupon_id, payment_state, stage, notes, note_tag_ids, attachment_ids, notes_ack, delivery_user_id, handover_code, idempotency_key (unique) |
| Booking stages | selection on booking: `new, scheduled, picked_up, washing, out_for_delivery, delivered, cancelled, rejected` |
| Status history | `laundry.booking.status` | booking_id, from_stage, to_stage, user_id, date, note |
| Inspection | `laundry.inspection` | booking_id, finding_tag_ids, note, attachment_ids, is_clear, customer_response (pending/ack/concern) |
| Note / finding tags | `laundry.tag` | name, kind (customer_note / inspection) |
| Machine | `laundry.machine` | partner_id, name, type (washer/dryer), capacity, state (free/running/finished/maintenance), cycle counts/hours (computed) |
| Machine cycle | `laundry.machine.cycle` | machine_id, booking_id, start, planned_end, end, duration, state — constraint: one running cycle per booking and per machine |
| Coupon | `laundry.coupon` | code unique, discount_type, value, valid_from/to, min_amount, max_discount, usage_limit, used_count, partner_id (optional), service_ids, customer eligibility, active |
| Offer | `laundry.offer` | partner_id, template, title, message, audience, recipient_ids, coupon_id, start/end, sent_count, opened_count |
| Notification | `laundry.notification` | recipient (res.partner), type, title, message, booking_id, offer_id, is_read, is_dismissed |
| Review | `laundry.review` | booking_id (unique), customer_id, partner_id, rating 1–5, feedback, tag_ids, reply, reply_date |
| Referral | `laundry.referral` | referrer_id, referee_id, code, state, reward_coupon_id |
| Payment | `laundry.payment` | booking_id, method (UPI/Cash/Card), amount, state, reference |
| Ads / banners | `laundry.banner` | kind (hero/promo/ad), image, title, text, active |

Dashboard KPIs (daily wash, on-time pickup, avg turnaround, repeat %, acceptance %, service mix, utilisation) are computed by server methods using `_read_group` over bookings, status history and cycles.

Security groups: `group_laundry_customer` (portal-based), `group_laundry_delivery`, `group_laundry_partner`, `group_laundry_manager`, plus `base.group_system`. Record rules: customer → own bookings/addresses/reviews; partner → records where `partner_id.user_ids` contains user; delivery → bookings where `delivery_user_id = user`.

## 7. Integration architecture

```
Browser ──(httpOnly session cookie)──▶ Next.js (route handlers / server actions)
                                           │  service API key + per-user token (server only)
                                           ▼
                                   Odoo 19  /api/v1/*  (custom JSON controllers, auth='none' + token check)
                                           │
                                       PostgreSQL
```

* Odoo exposes `/api/v1/auth/*`, `/api/v1/customer/*`, `/api/v1/partner/*` with a consistent envelope `{ ok, data, error:{code,message}, meta:{page,limit,total} }`.
* OTP: Odoo generates, hashes and sends through a pluggable SMS provider (config in Settings). Dev mode logs the code; **no bypass in production**.
* Login returns an opaque token; Next.js stores it only in an encrypted httpOnly cookie. The browser never sees Odoo credentials.
* All writes run through ORM with record rules applied (`with_user(user)`), never `sudo()` for user-scoped data.
* Rate limiting: OTP send/verify per mobile and per IP (Odoo side) + Next middleware.
* Live status: polling every 10 s in Phase 4; bus/SSE optional later.

## 8. Things in the prototype that are NOT in the written spec (kept anyway)

1. Customer notes & existing-damage tags + photos, and the partner "I have read the notes" gate before Accept.
2. Partner inspection findings (stain/damage tags, note, photos) / All clear, and customer reply (OK / concern).
3. Rider card with 4-digit handover code.
4. Hero banner presets and uploads, ad banner upload, profile picture upload.
5. Daily target bar (100 kg) on dashboard.
6. Bookings analytics view (by service, top areas) separate from live Orders.

## 9. Open decisions (need owner input)

| # | Decision | Recommendation |
|---|---|---|
| 1 | SMS/OTP provider | MSG91 (India, DLT templates) — pluggable, Twilio as alternative |
| 2 | Map provider | Google Maps JS API (key in env) as spec says; keep the SVG map as offline fallback |
| 3 | Online payments | Phase 1–5: "Pay after delivery" (Cash/UPI recorded by partner). Razorpay later |
| 4 | Odoo hosting | Odoo 19 CE in Docker + PostgreSQL 16, Next.js on Node 20/22 (or Vercel), Nginx + SSL |
| 5 | Partner pricing | Each partner sets base ₹/kg; service and speed multipliers global (as prototype) |

## 10. Phase plan

1. **Phase 1 (this doc)** — analysis, mapping, repo skeleton. ✅
2. **Phase 2** — Next.js app in `/web`: tokens + original CSS, every screen reproduced with mock adapters behind `services/*` (so Phase 4 swaps data source without touching UI). Visual check mobile/tablet/desktop, light/dark, 3 palettes.
3. **Phase 3** — `easy_laundry` addon in `/odoo/addons`: models, security, views/menus, sequences, demo data (the 4 sample laundries as *demo* records only), unit tests; `docker-compose.yml` for Odoo 19 + Postgres.
4. **Phase 4** — REST controllers + Next.js BFF, auth/OTP, replace mocks, status machine, notifications, uploads.
5. **Phase 5** — tests (Odoo `TransactionCase`/`HttpCase`, Playwright E2E).
6. **Phase 6** — deployment (Nginx, SSL, env, backups).
