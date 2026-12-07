# Easy Laundry 24 — Web (Next.js)

```bash
cp .env.example .env.local
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Phase 2 status
- Every prototype screen is rebuilt in React with the **original CSS copied unchanged** (`src/styles/prototype.css`) and the same class names, so the design matches 1:1 (checked side by side at 390 px and 1440 px).
- Data comes from `src/services/mock-data.ts` through the store actions in `src/contexts/AppStore.tsx`. Phase 4 swaps those actions for Odoo API calls; UI components do not change.
- Theme (day/night) and palette (Ocean/Berry/Mint) are saved in `localStorage` and applied before hydration (no flash). The prototype did not save day/night; this is fixed.
- The prototype's automatic 6-second tracking progression is removed. "Demo: next step" shows only while `NEXT_PUBLIC_DATA_SOURCE=mock`.
- Images (banner, ad, profile, note/inspection photos) are resized in the browser and kept in localStorage for now; Phase 4 uploads them to Odoo.

## Routes
| Route | Prototype screen |
|---|---|
| `/` | role picker (landing) |
| `/login` | phone + OTP |
| `/customer/home`, `/customer/orders` | home tabs |
| `/customer/booking` | pick |
| `/customer/tracking/[id]` | track |
| `/customer/rate/[id]` | rate |
| `/partner/dashboard · bookings · orders · machines · clients · offers · reviews` | partner dock views |
