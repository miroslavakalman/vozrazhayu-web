# Project status

Last checked: 2026-12-19

## Completed

- [x] Added the responsive public-site layouts based on the supplied page mockups: home, about, disclaimer, registry, act
  detail, objection dialog, and browser-only letter constructor.
- [x] Kept the public catalog data-driven and retained an explicit empty state; no placeholder act data was added.
- [x] Kept anonymous joining optional when `PUBLIC_API_URL` is unset.
- [x] Added working registry sort controls and clearer zero-data rendering.
- [x] `npm run check` passes with 0 errors, warnings, or hints.
- [x] `npm run build` succeeds.
- [x] Checked the home, about, disclaimer, and registry pages at viewport widths 360, 390, 768, and 1280 px; no
  horizontal overflow was observed.
- [x] Checked the mobile navigation, FAQ disclosure, and registry sort controls in the browser.
- [x] No third-party browser requests were observed during the page checks.

## Current blocker: the test act is not in the frontend export

The frontend is static: editing or advancing an act in Django does not update the website by itself. The frontend
`src/content/acts/` directory currently contains no exported act JSON, and the backend `export/index.json` currently
contains an empty list. The local backend API at `http://127.0.0.1:8000/` was unavailable during the last check, so the
current database state and the test act's workflow stage could not be verified.

To publish the act to the frontend:

- [ ] Start the backend and its database; confirm the test act is in the `published` stage. Reaching the final review role
  is not necessarily the same as publishing.
- [ ] Run `make export` in the backend repository and confirm `export/index.json` contains the act's slug and
  `export/acts/<slug>.json` exists.
- [ ] Run `npm run sync-content` in this frontend repository.
- [ ] Confirm the generated act appears in `src/content/acts/`, then check the catalog and its `/acts/<slug>/` page.
- [ ] Rebuild the static site for deployment after syncing. During local development, restart or reload the dev server if
  it does not pick up regenerated content.

## Next frontend and integration work

- [ ] Add Playwright coverage for the catalog, discussed/enacted act routes, dialog, constructor, and the guarantee that
  letter text is never included in network requests.
- [ ] Verify CSP against the generated production output and add the browser checks to CI.
- [ ] Add accessibility checks and test keyboard behavior at mobile and desktop widths.
- [ ] Complete the backend/frontend contract for `stage_step` and `recommended_for` when those fields are implemented in
  the backend.
- [ ] Verify that registry export data and its source are approved before presenting it as real-world statistics.
- [ ] Review public copy, disclaimer, and procedural text with the project's lawyer.
- [ ] Treat the supplied admin-panel mockup as separate Django admin work; it is not part of this Astro frontend change.

## Backend follow-up

These are tracked here for cross-repository visibility; this frontend change does not implement or verify them.

- [ ] Verify backend migrations, workflow tests, pytest, and lint.
- [ ] Verify role seeding, editorial transition actions, and the first-superuser instructions.
- [ ] Add and test `stage_step` and `recommended_for` across the backend export and frontend schema.
- [ ] Test registry rating/import behavior and anonymous-join throttling.
- [ ] Review access-log privacy, admin hardening, backups, CI security scans, and OpenAPI generation.
- [ ] Keep reminder endpoints disabled until the feature flag, consent, deletion, and email-encryption decisions are
  implemented and approved.
