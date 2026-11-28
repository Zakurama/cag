# React component and styling standards

Generic React performance rules live in the `react-best-practices` skill. This file records
this repository's conventions.

## Structure

- One component per folder: `src/components/<Area>/<Component>/index.tsx`, with sub-components
  nested inside (`GamePage/GamesRendering/TableHeader/`). Areas map to pages (`Accueil`,
  `GamePage`) or shared chrome (`Header`).
- Admin-panel customisations live in `src/components/payload/` and are registered by path in
  `payload.config.ts`. Run `npm run generate:importmap` after adding one.
- Reusable, non-visual helpers go in `src/utils/`. Table primitives (`TR`, `TH`, `TD`) and
  formatting helpers live in `src/utils/Table/`. Column sorting uses one class per column
  behind `SortStateFactory` (`src/utils/Table/Sort/`): add a column as a new class plus a
  factory case, not as a branch inside an existing comparator.
- Import with the `@/` alias (`@/components/...`, `@/payload-types`), not with long relative
  paths.
- Type data with the generated Payload types (`Jeux`, `Emprunt`, ...) from `@/payload-types`.

## Components

- Declare props as an `interface <Component>Props` and type the component with it.
- Components are Server Components by default. Add `'use client'` only where state, effects or
  browser APIs are needed (see `docs/standards/nextjs.md`).
- Don't leave `console.log` in shipped code.

## Styling

- **Tailwind CSS 4** utility classes, with the global sheet at `src/app/(frontend)/styles.css`.
  Put shared, repeated styles there as small named classes (`.link`, `.game-table`), not as
  copy-pasted class strings.
- **Theming**: dark mode is class-based (`@custom-variant dark` on `.dark`). The theme is
  stored in the `theme` cookie, read on the server in the root layout and toggled by
  `Header/ThemeToggle`. Every new surface must look right in both themes (`dark:` variants).
- Brand accent is orange `#ff7d00`, with `#f30000` for link hover. Reuse these, don't add new
  accent colours.
- Layout is mobile-first. Check `md:` breakpoints, as the header and home rows have
  mobile-specific variants.

## Accessibility

- Interactive elements are real `<button>`/`<a>`/`<Link>` with a French `aria-label` when they
  have no visible text (icon buttons).
- Tables use `<th scope='col'>`. Images have meaningful French `alt` text.

## Formatting

Prettier with single quotes, including JSX (`.vscode/settings.json`). ESLint
`next/core-web-vitals` + `next/typescript`.
