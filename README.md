# Easy Laundry 24

Laundry pickup & delivery platform.

| Folder | What | Stack |
|---|---|---|
| `web/` | Customer + Laundry Partner app | Next.js (App Router), React, TypeScript, original prototype CSS |
| `odoo/` | Backend addon `easy_laundry` + docker compose | Odoo 19 Community, Python, PostgreSQL |
| `docs/` | Prototype (`docs/prototype/easy-laundry-24.html`), analysis, rules | |

Start here: [`docs/PHASE1_ANALYSIS.md`](docs/PHASE1_ANALYSIS.md).
Odoo 19 coding rules (avoid known errors): [`docs/ODOO19_RULES.md`](docs/ODOO19_RULES.md).

Frontend and backend deploy independently. The browser talks only to Next.js; Next.js talks to Odoo server-side.
