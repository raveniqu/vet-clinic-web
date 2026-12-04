---
trigger: always_on
description: "Frontend Zero-Props architecture, hook cohesion, cache/UI feedback boundaries, design precedence, shadcn read-only/no-border rules, typography (text-sm), and 8px grid spacing."
---

# Client Rules (`CLI-*`)

Applies to `src/client/**` and UI rendering in `src/routes/**` alongside `ARCH-08`–`ARCH-13`.

## Reference Gate (Read Relevant Section Before Planning/Editing Frontend Domain)

- `CLI-01`–`CLI-05` (Routes, Screens, Zero Props + `CLI-04` Example): `.agents/references/rules/client/routes-screens-zero-props.md`
- `CLI-06`–`CLI-09` (Hook Cohesion & Feedback Ownership): `.agents/references/rules/client/hooks-and-state-ownership.md`
- `CLI-10`–`CLI-16` (Design Precedence, Shadcn, No-Border `CLI-15` Example, Auth): `.agents/references/rules/client/design-precedence-and-auth.md`
- `CLI-17`–`CLI-21` (CSS, No Emoji, 1-Comp/File, `text-sm` & 8px Grid Examples): `.agents/references/rules/client/styling-typography-and-grid.md`

---

## Routes, Screens & Zero Props (`CLI-01` – `CLI-05`)

- **`[CLI-01]` Route Renders Screen Only**: Route components MUST render `features/**/screens/*.tsx` or `features/**/screen.tsx`; MUST NOT compose `features/**/components/*` directly *(separates routing from UI layout)*.
- **`[CLI-02]` Screen Composition Root**: Screens compose layout and Zero-Props `features/**/components/*.tsx`. MUST NOT pass state, data, callbacks, config, `children`, `className`, or any props into Feature Components *(eliminates prop drilling and interface fragility)*.
- **`[CLI-03]` Pure Declarative UI**: Screens and Feature Components MUST contain declarative markup/layout only; encapsulate all state, fetching, calculation/filtering, and events in `features/**/hooks/*.ts`. MUST NOT declare, accept, or destructure React props or embed logic inside Feature Components *(enables DOM-free hook unit testing)*.
- **`[CLI-04]` No Inferred-Type Props Workaround**: Components MUST call scope-specific hooks directly (e.g., `useCustomersCard()`, `useCustomersActions()`). MUST NOT disguise props behind inferred types (`ReturnType<typeof useX>`, `typeof hook`, `Pick<ReturnType<...>>`, `ComponentProps`, `Parameters`) *(preserves true local ownership)*.
- **`[CLI-05]` No Hook Result Forwarding**: Each component calls its own hook; MUST NOT fetch hook state in a parent and forward/spread to children (`<Child {...useX()} />`, `<Child {...state} />`, `<Child data={hook.data} />`) *(prevents parent God components and re-render cascades)*.

---

## Hook Cohesion & Feedback Ownership (`CLI-06` – `CLI-09`)

- **`[CLI-06]` Single-Responsibility Hooks**: Scope each hook to one cohesive concern (form, dialog, pagination, mutation); MUST NOT create God Hooks combining queries, mutations, forms, dialogs, navigation, and UI state *(isolates re-renders and simplifies testing)*.
- **`[CLI-07]` Semantic Cohesion Over Line Count**: Split hooks by meaningful responsibility; MUST NOT shatter cohesive state/handlers into arbitrary micro-hooks *(avoids fragmented state flow)*.
- **`[CLI-08]` Server-State Toasts in Caches**: Handle server mutation success/error toasts solely in `src/client/caches/**`; MUST NOT scatter create/update/delete toasts across Screens or Components *(ensures uniform UX and prevents duplicate toasts)*.
- **`[CLI-09]` Local UI Feedback in Feature/Shared Hooks**: Handle client-only feedback (e.g., copy-to-clipboard) in Feature or Shared Hooks; MUST NOT force local UI interactions through `caches/` *(keeps cache layer strictly for network I/O)*.

---

## Design Precedence, Shadcn & Auth (`CLI-10` – `CLI-16`)

- **`[CLI-10]` User Design Is Binding**: Treat user-supplied Design, Mockup, Screenshot, or UI Spec as strict requirements; MUST NOT alter layout, spacing, typography, components, or interactions arbitrarily *(preserves product intent)*.
- **`[CLI-11]` Explicit Approval for Design Trade-offs**: Request permission stating what, where, and why before changing user design; MUST NOT modify UI for agent convenience or personal preference *(respects product ownership)*.
- **`[CLI-12]` Fallback Design Consistency**: Without user design, follow Existing Repository Design and `.agents/skills/shadcn/rules/**/*.md`; MUST NOT invent arbitrary external styles *(keeps visual consistency)*.
- **`[CLI-13]` Design Precedence Order**: Follow `User Design -> Existing Repository Design -> shadcn rules` strictly; MUST NOT deviate without user approval.
- **`[CLI-14]` Read-Only Shadcn Layer**: Treat `src/client/shared/shadcn/**` as read-only; build app wrappers in `src/client/shared/components/**` (e.g., `app-link.tsx`, `app-card.tsx`); MUST NOT edit `src/client/shared/shadcn/**` directly *(keeps upgrades safe)*.
- **`[CLI-15]` Design-System Boundaries Only (No Custom Borders/Rings)**: Render borders, rings, and shadows ONLY via shadcn primitives/variants (`<Card>`, `<Separator />`, `<Button variant="outline">`). **STRICTLY FORBIDDEN** to add arbitrary `border-*` or `ring-*` in `className` (e.g., `<div className="border-*">`, `<div className="border border-border">`, `<div className="ring-1 ...">`) *(prevents broken Light/Dark tokens and radius drift)*.
- **`[CLI-16]` Decoupled Auth Architecture**: Support Dedicated Auth Routes (`/sign-in`, `/sign-up` under `_public` + `beforeLoad` guards in `_private`/`_auth`) and Modal/Polite Auth Gate as configured; MUST NOT handle sign-in/sign-up or session checks inside Screens/Components—keep auth logic in `beforeLoad`, Feature Hooks, and `caches/` *(keeps UI pure Zero Props)*.

---

## Styling, Granularity, Typography & 8px Grid (`CLI-17` – `CLI-21`)

- **`[CLI-17]` System-Only `src/client/styles/*`**: Limit `global.css` to Tailwind v4 directives, CSS variable tokens (`:root`, `.dark`), font imports, and base HTML resets; MUST NOT add custom CSS classes, utility classes, keyframes, or ad-hoc CSS files *(prevents shadow CSS and theme drift)*.
- **`[CLI-18]` Zero Emoji in UI**: Use Lucide (`lucide-react`) or existing project SVG icons for all visual cues/decoration; MUST NOT render emojis anywhere in UI *(avoids OS-inconsistent SLOP display)*.
- **`[CLI-19]` One Component per File**: Export strictly 1 component per `.tsx` file in `features/**`, `screens/`, `core/**` (multi-component files permitted ONLY in `src/client/shared/components/*` and `src/client/shared/shadcn/**` for composition); MUST NOT declare nested components inside another component body *(prevents hidden prop closures and remount bugs)*.
- **`[CLI-20]` Typography Hierarchy (`text-sm` Base)**:
  - Use `text-sm` (14px) for body copy, `Input`/`ComboboxInput` (`text-base md:text-sm`, placeholder `text-sm`), descriptions (`SheetDescription`, `DialogDescription`, `ItemTitle`, `ItemDescription`), alerts (`AlertTitle`, `AlertDescription`), `ComboboxItem`, labels (`AppFieldLabel`/`FieldLegend`), interactive buttons (`size="sm"`+), and footer summaries with `font-semibold`/`font-medium` + `leading-relaxed` (Thai diacritic legibility).
  - Restrict `text-xs` (12px) strictly to `Badge`, `AppFieldDescription`, errors, Stepper subtext, and `ComboboxLabel`.
  - MUST NOT shrink primary text, descriptions, primary buttons (`Button size="xs"`), search items, or `ComboboxInput` to `text-xs`, `text-[11px]`, or `text-[10px]`.
- **`[CLI-21]` 8px Grid Flex/Grid Spacing**:
  - Use `flex`/`grid` with `gap-2` (8px), `gap-4` (16px), `gap-6` (24px), `gap-8` (32px) ONLY (fields `gap-2`, button/chip groups `gap-2`–`gap-4`, sections `gap-6`).
  - Keep 8px-aligned shadcn defaults (`FieldSet` `gap-6`, `DialogHeader`/`DialogFooter`/`ItemActions` `gap-2`). Override non-8px shadcn defaults via Feature `className` (`gap-2`/`4`/`6`) without editing `shared/shadcn/**`: `Field` (`gap-3`), `FieldGroup` (`gap-7`), `Item` (`gap-3.5`), `ItemContent` (`gap-1`), `Alert` (`gap-0.5`/`gap-x-2.5`), `SheetHeader` (`gap-1.5`), `ComboboxItem` (`gap-2.5`).
  - MUST NOT use `space-y-*`/`space-x-*`, odd/decimal `gap-*` (`0.5`, `1`, `1.5`, `2.5`, `3`, `3.5`, `5`, `7`), or half-unit padding/margin (`py-2.5`, `mt-1.5`) on Feature layouts.
