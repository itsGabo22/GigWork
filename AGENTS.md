# AGENTS.md — GigWork

Read this file before every task. It is the single source of truth for product rules, design tokens,
repo layout and workflow. If a request conflicts with a rule here, stop and ask the owner.

## Product summary

GigWork is an Android app (Expo / React Native) for **Pasto, Nariño, Colombia** that connects
**Clients** (people or businesses who need a service) with independent **Professionals**
(electricians, plumbers, web developers, cleaners, photographers… ~34 trades).

GigWork is a **contact portal**: it never sets prices, never dictates how or when work is done and
never takes a cut of the service payment. From Phase 3, Professionals spend in-app **credits** when a
Client selects them. Owner: Gabo (solo, Spanish-speaking). Default language: Spanish (es-CO), plus English.

## The 10 rules

1. **Vocabulary.** UI, i18n, DB and code say **Client / Professional** (ES: Cliente / Profesional).
   Never "employer / employee / applicant" or "empleador / empleado / postulado" as domain terms.
   Prefer "contact / select / offer your service" (ES: contactar / elegir / ofrecer tu servicio).
   Never "Postularme".
2. **No subordination signals.** Professionals set their own rates and availability. No mandatory
   schedules, no exclusivity, no instructions on how to perform work, and no penalties, ranking
   demotion or suspension for declining requests or being offline. Every moderation block carries a
   human-reviewable reason.
3. **Contact-portal neutrality.** The app does not fix prices or promise quality. Copy never says
   "guaranteed / garantizado / los mejores". Make clear the service is agreed between Client and
   Professional, who can always agree outside the app.
4. **Credits are not money.** Non-withdrawable, non-transferable, append-only ledger; balance is
   derived from the ledger; every change is atomic and server-side (Postgres function/RPC + RLS).
   The app never computes or writes balances itself.
5. **Security.** RLS on every table, least privilege, no service-role key in the app, input
   validation on client and server, no PII in logs, tokens in `expo-secure-store`.
6. **Privacy (Habeas Data, Ley 1581 de 2012).** Explicit, logged consent before processing personal
   data; collect the minimum. A Professional's contact data is revealed to a Client only after
   selection. Maps show APPROXIMATE zones only, never exact locations.
7. **City scope.** Users only see counterparts in their own city (initial city: Pasto).
8. **Design.** Purple = identity, navigation, primary actions. Orange = actions that need attention
   (publish a request, offer a service). Never both on every button. Every string goes through i18n
   (ES + EN). Respect reduced motion. Touch targets ≥ 48dp. Minimalist screens.
9. **Commits.** Atomic Conventional Commits `<type>(<scope>): <lowercase english summary>`. Stage by
   explicit path — never `git add .`, `git add -A` or `commit -a`. No force-push. No squash merge.
   Feature/design phases go on a branch (`phase-N/<topic>`) for review.
10. **Zero cost.** Free tiers / open source only. No billing accounts, paid APIs, SMS, real payments
    or EAS cloud builds (build locally). If something needs a credit card, don't use it — report
    the free alternative. Never commit secrets or `.env`. Never create cloud resources without the
    owner. Never modify `design-source/` (owner's originals, gitignored).

**Business numbers** (min visible balance, fee per selection, welcome bonus, default city, currency)
live ONLY in `src/config/defaults.ts` until they move to an admin-editable table (Phase 1/3).

## Design tokens (summary — source of truth: `src/theme/tokens.ts`)

Brand: purple `#401080`, orange `#FF7900`. Font: **Outfit** (`@expo-google-fonts/outfit`).

| Token                            | Light                                   | Dark                                    |
| -------------------------------- | --------------------------------------- | --------------------------------------- |
| background                       | `#F8F7FB`                               | `#100D18`                               |
| surface                          | `#FFFFFF`                               | `#1D1729`                               |
| surfaceSecondary                 | `#F0ECF5`                               | `#2A2238`                               |
| primary / onPrimary              | `#401080` / `#FFFFFF`                   | `#B89AFF` / `#100D18`                   |
| accent                           | `#D65C00`                               | `#FF8A24`                               |
| accentFill / onAccent (buttons)  | `#BF5500` / `#FFFFFF`                   | `#FF8A24` / `#100D18`                   |
| borderStrong (input boundary)    | `#736A80`                               | `#A9A1B8`                               |
| textPrimary                      | `#21172E`                               | `#F5F2FA`                               |
| textSecondary                    | `#736A80`                               | `#A9A1B8`                               |
| border                           | `#E7E1EF`                               | `#3C334B`                               |
| success / warning / error / info | `#16834A` `#A86200` `#C83242` `#245FCE` | `#42D392` `#FFC46B` `#FF7081` `#7DAEFF` |

Plus spacing (4-pt), radius, elevation, typography scale and motion (durations, springs) tokens.
Run `npm run check:contrast` after any color change.

Contrast rules (documented exceptions in `scripts/check-contrast.mjs`):

- Filled orange buttons use `accentFill` (light white-on-`#D65C00` is only 3.90:1).
- `accent` as text only at large sizes or for icons (light: 3.65:1 on background).
- Light theme: no `warning`/`success` text on `background`/`surfaceSecondary` (use surface, or
  icon + `textPrimary`); `textSecondary` on `surfaceSecondary` only at ≥ 18px semibold.
- On dark/purple backgrounds (splash, intro finale) use the **reversed** mark
  (`assets/brand/logo-mark-reversed.svg`: white G, purple briefcase) — purple G on `#100D18` is 1.6:1.

## Folder map

```
src/app/             Expo Router routes (SDK 58 default: _layout, onboarding, (tabs)/, settings, dev/)
src/components/ui/   Themed, accessible base components
src/features/        Feature modules (intro/, onboarding/, …)
src/theme/           Tokens, ThemeProvider, useTheme
src/i18n/            i18next setup, locales/es.ts + en.ts, formatCOP
src/config/          defaults.ts (business numbers), app constants
src/lib/             Small utilities (storage, motion helpers)
src/mocks/           Static mock data — REMOVE in Phase 1
assets/brand/        Vector logo SVGs + generated PNGs
assets/generated/    Android icon/splash PNGs generated from SVG (scripts/gen-brand-assets.mjs)
scripts/             Node scripts (check:i18n, check:contrast, asset generation)
design-source/       Owner's originals — never modify (gitignored)
```

`android/` is **not committed** (Expo CNG). It is regenerated by `npx expo prebuild` / `npx expo run:android`.
All native config lives in `app.config.ts`.

## Run on the Android emulator (PowerShell)

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:Path"
emulator -avd Medium_Phone_API_37.0     # in a separate window, if not running
npm install
npx expo run:android                    # builds the dev client locally and installs it
npx expo start --dev-client             # later runs: just start Metro
```

Checks: `npm run typecheck`, `npm run lint`, `npm run check:i18n`, `npm run check:contrast`, `npx expo-doctor`.

## Roadmap

- **Phase 0 — Foundations** (current): repo rules, design system, i18n, 3D intro, app shell with mocks.
- **Phase 1 — Accounts & profiles**: Supabase free tier, email/Google login, roles, city, trade catalog
  (~34 trades seeded ES/EN), dynamic skills per trade, own rate.
- **Phase 2 — Search & requests**: browse Professionals by trade and city; Clients post requests;
  Professionals respond.
- **Phase 3 — Credits & contact unlock**: ledger, welcome bonus, min balance for visibility, fee on
  selection, simulated top-ups, admin-configurable settings.
- **Phase 4 — Trust & reputation**: two-way ratings; rankings (top Professionals per trade, top
  Clients per city) with a minimum-reviews threshold or Bayesian average; never affects visibility
  of someone who declines work; reports; manual verification.
- **Phase 5 — City map**: Uber/inDrive-style map showing APPROXIMATE zones of Professionals who opted
  in as "available now", on request; free OSM tiles via MapLibre (no Google Maps billing);
  coordinates generalized server-side.
- **Phase 6 — Polish & Play Store release**: security review, terms, Habeas Data, listing.
