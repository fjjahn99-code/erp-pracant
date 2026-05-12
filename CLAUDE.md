# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Czech-language ERP web app for a small service company. Manages orders (zakázky), clients (klienti), calendar events, and settings. The UI is fully in Czech.

## Commands

```bash
npm run dev       # Start dev server at http://localhost:5173
npm run build     # Production build to dist/
npm run lint      # ESLint check
npm run preview   # Preview production build
```

No test suite is configured.

## Architecture

**Stack**: React 19 + Vite 8, React Router 7, TailwindCSS v4, Supabase JS client

**Pattern**: Single-page app with no backend — all data goes directly to Supabase via the JS client (`src/lib/supabase.js`). No ORM, no abstraction layer; pages query Supabase directly in `useEffect` hooks using raw Supabase query builder calls.

**Routing** (`src/App.jsx`): flat routes for 5 pages — Dashboard, Zakazky (orders), ZakazkaDetail, Klienti (clients), Kalendar, Nastaveni (settings). No auth wrapper.

**State**: each page manages its own state with `useState`/`useEffect`. No shared context or global store. After a mutation, pages manually refetch by re-running the query function.

## Database Schema (Supabase/PostgreSQL)

- **zakazky** — orders: `id, cislo, nazev, klient_id, stav` (poptavka/probiha/dokoncena/vyfakturovana)`, typ_prace` (hodinova/jednourazova)`, hodiny, sazba_za_hodinu, castka_za_praci, poznamky, datum_*`
- **material** — line items per order: `id, zakazka_id, nazev, cena`
- **klienti** — clients: `id, typ` (fyzicka/pravnicka)`, jmeno, nazev_firmy, ico, dic, telefon, email, adresa, fakturacni_adresa, same_adresy`
- **kalendar** — calendar events: `id, typ` (zakazka/poznamka)`, zakazka_id, datum, cas_od, cas_do, poznamka`
- **nastaveni** — app settings (single row): `nazev_firmy, format_cislovani, zkratka, vychozi_sazba`

## Key Dependencies

- `@fullcalendar/react` — calendar UI in `Kalendar.jsx`
- `@tanstack/react-query` and `lucide-react` — installed but not yet used
- TailwindCSS v4 loaded via `@tailwindcss/vite` plugin (no tailwind.config.js needed)

## Environment

Supabase credentials are read from `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). The `.env` file exists locally — do not commit credentials.
