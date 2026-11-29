# React component and styling standards

Generic React performance rules live in the `react-best-practices` skill. This file records
this repository's conventions.

## Structure

- One component per folder: `src/components/<Area>/<Component>/index.tsx`, with sub-components
  nested inside (`GamePage/GamesRendering/TableHeader/`). Areas map to pages (`Home`,
  `GamePage`) or shared chrome (`Header`).
- Admin-panel customisations live in `src/components/payload/` and are registered by path in
  `payload.config.ts`. Run `npm run generate:importmap` after adding one.
- Reusable, non-visual helpers go in `src/utils/`. Table primitives (`TR`, `TH`, `TD`) and
  formatting helpers live in `src/utils/Table/`. Column sorting uses one class per column
  behind `SortStateFactory` (`src/utils/Table/Sort/`): add a column as a new class plus a
  factory case, not as a branch inside an existing comparator.
- Import with the `@/` alias (`@/components/...`, `@/payload-types`), not with long relative
  paths.
- Type data with the generated Payload types (`Game`, `Loan`, ...) from `@/payload-types`.

## Types and constants

A component file renders; the values and shapes it works with live next to it:

```
GamesRendering/TableHeader/
├── index.tsx       TableHeaderProps + the component
├── types.ts        other types (CatalogueColumn)
└── constants.ts    named values (COLUMNS)
```

- **Props stay in the component file**, as `interface <Component>Props` right above the
  component: they are its signature. Every other type goes to `types.ts` in the same folder.
- **No magic values in logic or markup**: lists, URLs, colours, durations, thresholds, cookie
  names... get a named `SCREAMING_SNAKE_CASE` constant in `constants.ts` next to the code that
  uses them. Prefer one list of objects (`COLUMNS`) over parallel arrays aligned by index.
- **Shared values have one home**: used by several features, they go to a shared module
  (`src/utils/<topic>/constants.ts`, e.g. `utils/theme`, `utils/time`, `utils/site`); domain
  values to their service (`src/service/games/constants.ts`). Never copy a value.
- French UI text written once in JSX (headings, labels, `aria-label`s) stays inline: it is
  content, not configuration. Text or data used in several places becomes a constant.
- Colours are Tailwind theme tokens in `styles.css` (`@theme`, e.g. `--color-brand`), used as
  `bg-brand/20` or `var(--color-brand)`, never as hex values in classes.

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
  stored in the `theme` cookie, applied before first paint by `THEME_INIT_SCRIPT`
  (`src/utils/theme/script.ts`) and toggled by `Header/ThemeToggle`. The server never reads it,
  so pages stay prerenderable. Every new surface must look right in both themes (`dark:` variants).
- Brand colours are the `@theme` tokens `brand` (orange `#ff7d00`) and `link-hover` (`#f30000`).
  Reuse them, don't add new accent colours.
- **Content that streams in must not move what is already painted.** The catalogue table has
  fixed column widths (`widthClass` in `TableHeader/constants.ts`, `table-fixed`), so its
  headings stay still while rows load or a search filters them.
- Layout is mobile-first. Check `md:` breakpoints, as the header and home rows have
  mobile-specific variants.

## Accessibility

- Interactive elements are real `<button>`/`<a>`/`<Link>` with a French `aria-label` when they
  have no visible text (icon buttons).
- Tables use `<th scope='col'>`. Images have meaningful French `alt` text.

## Formatting

Prettier, configured in `.prettierrc.json`: single quotes (JSX too), 100 columns, trailing
commas. Run `npm run format`; CI runs `npm run format:check`. ESLint
`next/core-web-vitals` + `next/typescript`.
