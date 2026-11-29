# Editor margins report

Editor pages now use a centered 46rem column with 16px gutters. Result editing, section editing, and settings use a 52rem column. Breadcrumbs, navigation, metadata, proof headings, save controls, and remarks stay within their page column. The whole-section view shares the public reader’s width and typography.

TeX pairs extend to the old wide layout’s 90rem cap on screens above 800px. They stack in one column at 800px and below. In the whole-section view, Edit inserts the wide pair for the selected introduction, statement, or proof. Save and Cancel remove the inline form, which restores the rendered block to its reading width.

## Files changed

- `public/static/style.css` defines the shared main gutter and removes the wide main rule.
- `public/static/editor.css` sets editor column widths, centers the wide TeX pairs, and lets metadata controls shrink to fit mobile screens.
- `src/views/layout.ts` removes the wide main class and bumps `ASSET_VERSION` from `14` to `15`.

## Verification

- `npm run typecheck` passed.
- `npm test` passed all 49 tests with `NODE_OPTIONS=--test-isolation=none`. The default Windows sandbox run failed to spawn test subprocesses with `EPERM`. The in-process setting was applied for the verification command only.
- Eight pages rendered from in-memory fixtures and passed markup and asset-version checks. The suite also covers whole-section rendering and inline saves.
- `git diff --check` passed for the changed source files.

The table gives calculated CSS dimensions at the default 16px root size, before any scrollbar adjustment. The main column dimensions include their gutters.

| Viewport | Reading column | Form column | TeX pairs |
| --- | ---: | ---: | --- |
| 1440px | 736px | 832px | 1408px centered, two columns |
| 1024px | 736px | 832px | 992px centered, two columns |
| 375px | 375px | 375px | One column, 343px at the main level and inset inside proof fieldsets |

Browser measurements and interactive Save and Cancel checks remain unverified. Headless Chrome failed to start in the Windows sandbox, the connected browser timed out, and desktop automation access to Chrome and Edge was denied. All verification used local fixtures or tests.
