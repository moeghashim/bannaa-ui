# Working in this repo

Read `PLAN.md` first. `preview/index.html` is the approved visual target.

## Rules

- **Right to left first.** Use logical properties and utilities (`ms-`, `pe-`, `start-`, `text-start`). `left`, `right`, `ml-`, `pr-` need a reason. Isolate Latin fragments with `<bdi>`.
- **Never compare raw Arabic text.** Search, filter and typeahead go through the shared Arabic folding helper, so `احمد` finds `أحمد`.
- **Never hard-code digits, dates or plurals.** Use the shared formatters. Arabic has six plural forms.
- **Style through tokens.** No colour literals in components. Every component must work in four themes, light and dark. Text needs 4.5:1 contrast; control edges and focus rings need 3:1.
- **Do not rebuild what shadcn or UI SDK ships.** Add it as a registry dependency.
- **User-facing text is Arabic by default and overridable**, including screen-reader text.
- **The README is always current.** Any change to what a user can install or do updates `README.md` in the same pull request. Only document commands that were run in a clean project.
- **Credit everything.** A new dependency, adapted file or font updates `CREDITS.md` in the same pull request. Adapted files keep their licence notice.
- **No personal data or secrets** in code, fixtures or commits.
- **Keep checks fast.** Test an interaction once. Repeat only layout, focus and contrast checks across themes. Before pushing, run the browser tests for what you changed: `npm run e2e -- tests/site.spec.ts`.
- Comments explain why, and only where the code cannot.
