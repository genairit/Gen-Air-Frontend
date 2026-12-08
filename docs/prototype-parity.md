# Prototype parity checklist

Goal: the app matches the **GENAIR הנדסה** prototype in data, abilities, components and layouts. The app's design language (`docs/design-language.md`) stays; prototype CSS is never copied.

- Prototype source: [`docs/prototype/index.html`](prototype/index.html) (single file, 7,213 lines) and [`docs/prototype/items.json`](prototype/items.json) (1,862 price-list rows). Refs below are line numbers in that file.
- Baseline: `origin/dev` at `349c7d5` (frontend) / `456912f` (backend). Status: `todo` · `partial` (exists in dev, needs work) · `done` · `n/a` (intentionally not ported).
- A row is closed only when the behaviour is shown working in the running app, next to the prototype.
- Decisions: keep app-only features (auth/RBAC, employees, Priority sync, Jenny, publication pipeline); the development-only procurement BOQ / purchase workspace was removed and replaced by the BOQ estimate (G6–G8). Adopt the prototype's statuses/lists verbatim, with migrations for existing records.
- Prototype mechanisms with no equivalent here: offline mode, `g2_pending`, `recoverLocal`, `migrateOld`, `migrateSlots`, `mergeDupTasks` → `n/a`.

## A. Foundations

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| A1 | App settings store (company, templates, lists, wizard memory) + admin editing | `DEFAULT_SETTINGS` 683, settings view | partial (backend module + list editor for 5 lists done; company, mail templates, quote terms, agents/managers, wizard memory editors todo) |
| A2 | Per-entity activity log (יומן) | `logTo` 1088 | partial (backend `activity-log` module done; not yet written to by other modules; UI todo) |
| A3 | Trash with restore / permanent delete | `softDelete` 897, `restoreTrash` | partial — `/trash` (nav "סל מחזור", `settings.manage`): lists soft-deleted customers, projects, quotations and tasks (`GET /trash`), restore per row (`POST /trash/:kind/:id/restore`, 409 when a live item has the same name/number). Verified on embedded Postgres. No permanent delete (foreign keys) and no contacts/plans/BOQs yet. FE not browser-checked. |
| A4 | User attributes: signature text/image, consultant, quote approver, plan approver | `settings.people` | partial (backend `user-profile` module done; employee form UI todo) |
| A5 | Task statuses לביצוע/בעבודה/מחכה לתשובה(+who)/נשלחה לאישור(+who)/הושלם | `TASK_STATUSES` | partial (values + labels migrated; wait-who picker for נשלחה לאישור todo) |
| A6 | Task types הצעת מחיר/תוכנית/הזמנה/כתב כמויות/גבייה/כללי + case slots | `TASK_TYPES`, `SLOTS` | partial (backend enum + FE constants for the 6 types, picker hides גבייה, only quotation/planning stay protected; per-stage billing tasks, order/BOQ auto-creation and the billing case slot todo) |
| A7 | Quote statuses (8) + `archived`, `kind:order` | `Q_STATUSES`, `qStatusLabel` | partial (finding: the prototype stores only 4 statuses and derives the rest; the app's draft/review/approved/cancelled + rejection history + delivery state already map onto them. Labels now use the prototype wording. Still todo: `sent` and `order` as first-class lifecycle states and `archived` — they come with the send/order/versions work in E2/E13/E15) |
| A8 | Plan statuses (8) + 5-stage stepper | `PLAN_STATUSES` 612, `PLAN_STAGES` 4087 | partial (finding: the 6 stored drawing statuses map 1:1 onto the prototype's statuses after `בתכנון`; labels + stage table + `planStageIndex` done. `בתכנון` and `נשלחה לביצוע` are still not stored states — they depend on the unified plan entity, F1) |
| A9 | Project kinds (8) + groups | `KINDS`, `PKIND_GROUPS` 2342 | partial (backend migration turns `project_types` into the 8 prototype kinds, ids kept; FE `PROJECT_KIND_GROUPS` + `projectKindGroup` done; list chips and form copy todo) |
| A10 | Project phases טרם התחיל/בתכנון/בביצוע/בוצע + computed journey | `PHASES`, `projPhase` 2326, `projectStage` 2282 | partial (backend `projects.phase` + FE labels/helper done. Decision change: `project_stages` is NOT replaced — it holds the apartment approval statuses, a different concept. Phase pill popover, computed fallback from orders/plans and the journey are todo) |
| A11 | Client kinds פרטי/יזם/קבלן/אדריכל/מוסד | `CLIENT_KINDS` | partial (backend `customers.client_kind` + form select done; list kind chips and company backfill by hand todo) |
| A12 | Sale/payment terms (11) + cancel clause | `SALE_TYPES` 638 | partial (backend `quotations.sale_type` + picker in the quote payment card done; printed paragraph per type, cancel clause, customer default and mapping from the old payment terms todo) |
| A13 | Occupant types רוכש/בעל קרקע/השכרה; unit-status auto transitions | `OCC_TYPES`, `syncUnitStatus` 622 | partial (unit statuses done; occupant types already exist as `apartment_ownership` landowner/buyer/renter — label now "בעל קרקע" as in the prototype; Excel import header and backend labels keep "בעל קרקע בתמ״א" so existing templates still work; default-by-TAMA and `syncUnitStatus` auto-transitions todo) |
| A14 | Editable lists: cancel reasons, plan checklist, NEXT_CHIPS, ITEM_STAGES, MS_TRIG, EXEC_DEFAULT, FOLDER_STD | 636–675, 3001 | partial (prototype defaults + admin editor for cancelReasons, planChecklist, unitStatuses, nextStepChips, itemStages; cancel reasons are used as quick picks in the quote cancel step. The other four lists are stored but no screen reads them yet — their screens are todo; MS_TRIG, EXEC_DEFAULT, FOLDER_STD not started) |
| A15 | Catalogue parity with `items.json` (+ classify, nosale, hidden, overrides, change log) | `loadCatalog` 1365, `classify` 1292 | partial (backend: read-only diff report + insert-only migration for missing non-equipment products, see `Gen-Air-Backend/scripts/catalogue-prototype`. Against the 31/10 seed: 77 missing products, 160 missing AC-equipment rows, 76 price differences, 179 description differences. Equipment, prices and descriptions need a person; not run on live data. Classification already exists as derived SQL; hidden/nosale overrides, bulk % change and change log todo) |
| A16 | Static engineering data (pipe limits, connection tables, kinds, components, TAMA, drilling, repair, heating, smoke, BOQ prices/params) | 5444–5590, 6259–6347, 1379–1393 | partial — BOQ price list (38 items), smoke / ventilation / equipment items (118), engine parameters and the model→code map are copied from the prototype into `boq_price_items`, `boq_smoke_items`, `boq_engine_settings` (migration `20261210110000`) and are editable in Settings. Pipe limits, connection tables, TAMA, drilling and repair data are not copied yet. |

## B. Shell and navigation

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| B1 | Nav entries and order (17) with permission/role gating | `NAV` 1093 | partial (existing entries reordered to prototype order; entries for pages not built yet — quotes, plans, BOQs, finance, home, stock, purchasing, assistant, tracking — are added with their epics) |
| B2 | Nav counts (my tasks, open quotes, projects, clients, contacts, unsent plans, catalogue) | `renderNav` 1130 | partial: BE `GET /nav-counts` + sidebar badges for projects/tasks/quotes/clients/contacts/catalogue; unsent plans wait for the plans page |
| B3 | Default route by role (board for billing/admin, home otherwise) | 1112 | partial: `/` is now התיקים שלי (tasks grouped into cases), projects board moved to `/projects`; people without tasks.read go to the board; billing/admin dashboard waits for the finance epic |
| B4 | Page titles/subtitles + time-of-day greeting | `TITLES` 1269 | partial (subtitles for existing pages + greeting on the board; titles for new pages come with their epics) |
| B5 | Mobile bottom bar (4 + עוד sheet) | `moreSheet` 1122 | partial |
| B6 | Global search (`/`, ≥2 chars, 6 groups, ↑↓/Enter/Esc) | `globalSearch` 1149 | partial (top-bar search with `/`, 5 groups, keyboard nav; apartments group and result-click verification in the running app todo) |
| B7 | Context bar: back, breadcrumbs, case-drawer button, new-client/quote/project | `renderCtxBar` 1243 | partial: breadcrumbs (building · apartment · client, linked) and + לקוח / + הצעה (only inside a project) / + פרויקט in the top bar, permission-gated, hidden on the catalogue; back link already existed; case-drawer button waits for the case drawer |
| B8 | Project tab tiles in top bar ≥1000px | 1260 | skipped – layout-only; the app's project page keeps its own tabs |

## C. Clients, contacts, projects, units

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| C1 | Client form: kind, idno required, Priority no. unique + alt, auto num, duplicate rules, missing tag | `openClient` 2175 | partial |
| C2 | Client drawer: projects grouped by building, client documents, contacts, call/Gmail buttons, save + new project, cascade delete | 2175–2260 | partial – the customer page already lists projects grouped by building and has tel / mailto; added Gmail and WhatsApp links. Client documents, save + new project and cascade delete are not built. |
| C3 | Clients list: projects + open-quotes columns, kind chips | 2163 | partial |
| C4 | Contacts: role suggestions, missing tag, duplicate warning, compact/full picker | 2098–2160 | partial |
| C5 | Projects list: filters, building-card grid, phase pill popover, meters | 2344 | partial |
| C6 | Project form (kinds, parent building, TAMA, occupant, architect, credit, lowering, agent/manager/handler, team, drive) | 3246 | partial |
| C7 | Building questionnaire (apartment range parser, 9 questions, coordinator, banner) | `genUnits` 3376 | partial – 8 fixed questions stored per building (`project_questionnaires`, `GET/PUT /project/:id/questionnaire`), editable card on the building page, answers shown on every apartment next to the building notes. Developer profit already lives on the building. Missing: apartment range parser / unit generation, coordinator contact, "must fill" banner, copy from another project |
| C8 | Unit/apartment drawer + delete guards | `openUnit` 3471 | partial |
| C9 | Project header: breadcrumbs, phase pill, journey, done-lock, archive, rulesBar | 2399 | partial |
| C10 | Overview tab (title block, "מה יש בפרויקט", questionnaire, details, contacts) | 2473 | partial |
| C11 | Apartments tab (columns, inline status, aptSummary, tenant-folder sync) | 2947 | partial |
| C12 | Execution matrix tab | 3032 | partial — building tab "ביצוע": per-apartment item marks (done / not relevant / cleared, who and when), whole-stage button, execution team chosen by a manager (settings.manage). Fixed five stages; custom stages and amounts, execution notes, pipe metres, history row and Excel are not built. Not browser-checked. |
| C13 | Cumulative bill tab (terms, price list, KPIs, bills, document, Excel) | 3132 | partial (orders, bills, milestones, price import exist) |
| C14 | Progress tab | 2721 | partial — building tab "התקדמות" (`GET /project/:id/progress`, needs `projects.read` + `tasks.read`): per apartment the latest task (type, title, status, date, handler) and task count, plus the 12 most urgent open tasks of the building. The prototype fills this from an imported Notion table; the app derives it from live tasks, so there is no import and no building general-notes list. Backend verified on embedded Postgres; FE typechecks, not browser-checked. |
| C15 | Collection tab (milestones, bills & payments, projFinance) | 2732 | partial |
| C16 | Tasks tab (checklist items + inline editor + archive) | 2636 | partial |
| C17 | History tab (merged log ≤300) | 2629 | partial: tab merges stage moves with task and quotation status changes and logged notes (`GET /activity-log/project/:id/timeline`, ≤300); plan events and per-edit entries wait until those modules write to the log; SQL not yet run against a real database |
| C18 | Project AI tab (chips, brief, tools) | 2595 | partial (Jenny) |
| C19 | Files tab (folder-name check, twins, drag-drop, 10 MB) | 2537, 3513 | partial |

## D. Tasks, cases, home

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| D1 | Case model + slots + handler resolution | 1465 | partial |
| D2 | Case drawer "תיק לקוח" + pickCase | 1533 | partial – project overview is the case view (quotes, orders, plans, tasks); added "פתיחת תיק" on my cases, which opens the global search. No separate slot drawer. |
| D3 | Tasks page filters (who/type/urgent/archive), grouping, status popover, inline editor | 1852 | partial |
| D4 | Task editor: wait-who, next chips, checklist items, send-next / plan-done flows | 2046 | partial |
| D5 | Home "התיקים שלי": tiles, case groups, slot chips, side blocks | 1715 | partial: 3 task tiles, cases grouped urgent / mine / waiting, project filter, task chips linking to each task; quote tiles, slot chips with inline expand, apartment filter and side blocks todo |

## E. Quotes and orders

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| E1 | Quotes list page + filters + summary | `VIEWS.quotes` 4392 | partial: `/quotations` with nav entry + count, status tabs with counts, search, list with client · project, status, agent, updated, pre-VAT total, summary line, back link from a quote, "mine" checkbox (server-side: creator or sales agent); follow-up (3+ days) needs a sent date the app does not store yet, archive/rev/BOQ tags have no app equivalent, scan-old-quote and new-quote buttons wait for their flows |
| E2 | Numbering YYMM-NNNNNN, revisions, archive, version chips | 4383, `qRev` | partial |
| E3 | Create flow + defaults + REFUND line | 4504 | partial |
| E4 | Line table: kinds, typeahead popup, keyboard, nosale, red rows | 4885, 5136 | partial |
| E5 | Bold added-description words (live diff) | `descAdded` (live artifact only) | partial — `markAddedWords` ported with tests (60% kept-words rule, generic 000 item excluded); BE sends `catalogueDescription` on unapproved quote lines; editor row bolds the added words. Not yet in the printed document / PDF, and approved snapshots have no catalogue text. |
| E6 | Option lines (qty 0), `isOptLine` | 4327 | partial — quantity 0 now allowed end to end (migration `20261209100000_quotation_option_lines` relaxes `chk_item_quantity` to >= 0, selection service accepts 0, FE guard and input min 0); a line with quantity 0 and a price shows an "אופציה" note in the editor and contributes 0 to totals. Not yet printed as "אופציה" with unit price only in the document / PDF; migration not run against a database. |
| E7 | Section check row + condenser recommendation + load % + pipe limits | `sectionCheckRow`, `recommendCond` | partial – load ratio per circuit and the configurable ratio warning already existed; added "אין מעבה" hint per VRF/multi system with a recommended condenser (smallest priced one at ≤120% load, from the catalogue) and an add button. Missing: connection tables (TORN), pipe length limits, branch kits, thermostat/remote counts, valve box, swap-system |
| E8 | Room wizard + price-list/repair/heating modes | `openWizard` 5588 | partial – room wizard card in the quotation editor: rooms with BTU pick the smallest fitting indoor unit per room from the catalogue (3% tolerance), grouped into lines with room names; the condenser hint then recommends the outdoor. No price-list, repair or heating modes, no connection tables or pipe limits. |
| E9 | Pricing: developer gross-up, pipe 150, negative qty 50%, discount types incl. final | `linePrice` 4324, `qTotals` 4330 | partial |
| E10 | Developer credit + 50% credit drawer + guards | `qDevCredit`, `qHalf` | partial – developer credit done: apartment quotes get a "זיכוי יזם" button that adds/replaces one negative REFUND line (first in the General section, amount from the apartment credit); BE migration `20261209110000` allows negative price only for sku REFUND and seeds the item. Missing: 50% credit drawer (original quote attach + Claude read), credit-not-used guard before send, credit line not yet styled/printed specially in the PDF |
| E11 | Approval flow (to-approve, approve, reject → נדרש תיקון) | `qToApprove` | partial |
| E12 | Pre-send sanity checks + terms confirmation + PDF-current check | `qSaveSend` 4772 | partial – before the email send button: "no pipe line" and "sale type does not fit the 100,000 amount" checks with an "I checked" confirmation; missing: project-notes keywords (crane/scaffolding), ממ"ד, credit check, payment-terms picker at send (PDF-current is already enforced by the publication pipeline) |
| E13 | Send drawer: Gmail/mailto/WhatsApp, threads, attachments, follow-up task | `qSend` | partial |
| E14 | Cancel with reason + stamped PDF; leave-draft guard | `qCancel`, 4700 | partial |
| E15 | Open order, billing tasks per stage, attachments, payments, tags | `qOrder` 4593 | partial |
| E16 | Details panel, notes, log; sticky bar + ⋯ menu | 4814–4884 | partial |
| E17 | Document: company/recipient blocks, BOQ variant, categories, options, terms, signature | `quoteDocHtml` 5757 | partial |
| E18 | PDF/Excel/TSV exports + file-name pattern | `makePdfBlob`, `qXlsx`, `quoteFileName` | partial |
| E19 | Scan old quote (AI) + review drawer | 4415–4486 | todo |
| E20 | Follow-up notices (stale drafts, 3+ days, waiting, approvals, billing) | 4663–4751 | partial – `GET /follow-ups` + "הצעות למעקב" card on my-cases: own drafts untouched 3 days and sent quotes past follow_up_at; "עדיין מחכה" snooze (+3 days, via the customer follow-up endpoint) on sent quotes; no snooze for drafts, no pop-up drawer, no waiting-task/plan/billing notices |

## F. Plans

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| F1 | Unified plan entity (migrate drawings + execution plans) | `PLAN_STATUSES`, plan fields | todo |
| F2 | Plans list page | 3947 | partial — `/plans` (nav "תוכניות", engineering permissions): open/all/per-status tabs with counts, search, status-ordered table, project link. Lists the latest drawing per project (`GET /engineering-drawings`); row opens the project, not a plan drawer; apartment column and execution-plan sends wait for F1. Not browser-checked. |
| F3 | Plan drawer: stepper, "עכשיו" card, file slots + Drive sync, drift, checklist, history | `openPlan` 4101 | partial (plans cards on dev) |
| F4 | Transitions: review, approve/reject, send to client, send to execution, new version | 4113–4310 | partial |

## G. BOQ

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| G1 | BOQs list page | 3848 | partial — `/boqs` (nav "כתבי כמויות"): all estimates across projects (existing `GET /engineering-estimates`, now with `projectName`), search by title/project/owner, status chip, subtotal, owner, updated; row opens the estimate. Missing prototype columns scope / step / open questions (need G2 steps + questions model). Not browser-checked. |
| G2 | Project BOQ tab (header, 5 inner tabs, 8 steps) | 6356 | partial — project and apartment tab "כתב כמויות" (permission `project_boq.read`; editing `project_boq.manage`) lists the estimates, creates one with name and scope (7 scopes), and edits types (mini-central, wall / single, VRF, prep), lines, smoke section and project prices. The 8 workflow steps, questions and sketch approval are not built. |
| G3 | Architect files: recursive read, mail import | 6442 | partial |
| G4 | Questions incl. permanent rules | 6733 | partial |
| G5 | Sketch + types table + type drawer | 6757, 6672 | partial |
| G6 | Engine (`boqLines`, `boqPrice`, `boqMissing`) | ~6180–6260 | done (server) — `boq-estimate.engine.ts` ports `boqLines`, `boqPrice` (project price → list → catalogue SKU), type totals (ac / vent split, diversity) and `boqMissing`; the three Hamitla 4 sketches price to 22,463.40 / 21,893.40 / 22,073.40 as in the prototype self-test. The editor shows live server-priced totals (`POST /boq-estimate/preview`). Frozen prices at send time and the question/rule steps are not ported. |
| G7 | Smoke pricing tab | 6382 | done — smoke section of an estimate (scopes "מיזוג + שחרור עשן" / "שחרור עשן בלבד"): rows from the smoke item list priced by kind (net ÷ margin, fan install, LG / Hisense / ACP list factors, fixed), margin field, typed net override, notes. Not browser-checked against a real backend. |
| G8 | Project prices drawer; `boqQuote`; Excel workbook | `boqPrices`, `boqQuote` | partial — per-estimate price overrides and "open price" codes ("מחירי הפרויקט" card), Excel export (`GET /boq-estimates/:id/export`: summary, a sheet per type, smoke sheet). `boqQuote` (turning the BOQ into a quotation) is not built. |

## H. Finance and dashboards

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| H1 | לוח בקרה: KPIs, monthly chart, phase bars, kanban | `VIEWS.board` 1201 | partial — `/dashboard` (nav "לוח בקרה", `payments.record`): 4 KPI tiles (active orders, open bills, due now, unbilled + paid to date), projects-by-phase bars, top-7 open bills, kanban by phase (14 cards per column, due-now first), cards open the project's collection tab. Browser-checked on mock data. Missing: 12-month submitted/collected chart (bills have dates but no monthly endpoint yet), "collected in last 12 months" tile, default route `/` for billing users. |
| H2 | כספים page | 1789 | partial — `/finance` (nav "כספים", `payments.record`): tiles (balance, due now, orders, submitted, paid), tabs due-now / has-balance / all with counts, search, table client/project/phase/orders/paid/balance/due now; row opens the project's developer-order tab. Built on `GET /finance` (existing bills, developer orders and payment milestones, same summary as the collection tab). Browser-checked on mock data. Missing vs prototype: collection stage chips (גביה/תביעה), collection handler filter, follow-up date — the app has no data for them. |
| H3 | דשבורד מעקב | 6929 | partial – `/tracking` (SETTINGS_MANAGE): open tasks per employee × type with urgent counts, quotations per status; no date/employee filters yet |

## I. Admin and tools

| ID | Item | Prototype ref | Status |
|---|---|---|---|
| I1 | Settings tabs (people, lists, mail, company/terms, drive, BOQ price list, lists, data) | 7004 | partial – settings page edits company details, quote terms and mail templates (stored under the backend keys company, quoteTerms, mailTemplates) next to the lists card. Not yet read by the PDF or mail code; people stays on the users page; agents, managers, mail on/off and Drive are not built. The BOQ price list tab is built ("מחירון כתב כמויות": prices, smoke items, engine parameters; shown with `project_boq.manage`). |
| I2 | Catalogue: bulk % change + undo, edit, add, change log | 6853 | partial |
| I3 | Projects Excel import + pending-import approval | 6014, 4338 | todo |
| I4 | Drive: folder standard, name check, twins, bulk link, in-app browser | 3513–3712 | partial |
| I5 | CFM calculator parity | 3871 | partial |
| I6 | Stock | 3940 | partial: `/stock` read-only list (code, description, quantity, unit, location, notes), search, empty state, nav entry; backend table `stock_items` + `GET /stock`; no import or edit screen (the prototype has none either), rows are loaded by an administrator |
| I7 | רכש folder view | 3858 | done — `/purchasing` (nav "רכש"); BE `GET /project-drive/purchasing` does one batched Drive query over all top-level project roots, matches `הזמנות רכש` / `רכש ציוד` subfolders, cached 5 min. Open-folder links, search, count, empty state. Not run against real Drive. |
| I8 | עוזר Claude page | 7132 | todo |
| I9 | Backup (Excel), merge duplicates, restore from trash | 7090 | partial (restore from trash done via A3; customer merge done: `POST /customer/:id/merge` + "איחוד כפילויות" card on the customer page, refuses a duplicate synced to Priority; contact merge and Excel backup still todo) |
