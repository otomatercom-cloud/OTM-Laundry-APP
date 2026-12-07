# Odoo 19 rules for this repo

Checklist used when writing the `easy_laundry` addon. Add a line here every time an install/test error teaches something new.

## Views
- Use `<list>` (not `<tree>`); action `view_mode` = `list,form,kanban`.
- No `attrs=` / `states=`. Use `invisible="..."`, `readonly="..."`, `required="..."` Python expressions.
- Chatter: `<chatter/>` inside the form (not the old `oe_chatter` div).
- Kanban template name `card` (`<t t-name="card">`).
- Search view `<filter>` with `domain`; group by with `context="{'group_by': 'field'}"`.

## Python / ORM
- `create` must be `@api.model_create_multi` and take `vals_list`.
- No `name_get`: use `_compute_display_name` / `_rec_name`.
- SQL constraints: `_name_uniq = models.Constraint('UNIQUE(name)', 'msg')` (class attribute) — `_sql_constraints` is deprecated in 19.
- Indexes: `models.Index(...)` or `fields.X(index=True)`.
- Aggregations: `_read_group(domain, groupby, aggregates)`; avoid public `read_group` (deprecated).
- Domains: `from odoo.fields import Domain` (not `odoo.osv.expression`).
- Translations: `self.env._("text")` preferred over `_()`.
- `fields.Datetime.now()`, never naive `datetime.now()` for stored values.
- Never `sudo()` for user-scoped reads; use record rules and `with_user()`.

## Controllers
- JSON-RPC routes: `type='jsonrpc'` (was `'json'`). For plain REST JSON use `type='http'` and return `request.make_json_response(...)`.
- Public API: `auth='none'` or `'public'`, `csrf=False`, validate token yourself, set `cors` only for allowed origins.

## Security
- `res.groups`: groups are grouped by `privilege_id` (`res.groups.privilege`), not `category_id`.
- `res.users.group_ids` (was `groups_id`); `res.groups.user_ids` (was `users`).
- Every model needs a line in `ir.model.access.csv`; transient wizards too.

## Manifest
- `'version': '19.0.1.0.0'`, `'license': 'LGPL-3'`, list `data` files in load order: security → data → views → menus.

> Items marked from release notes; confirm on first install and correct here if Odoo reports otherwise.
