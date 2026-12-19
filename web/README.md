# Vozrazhayu public website

Static Astro website for the public, non-personal-data part of the project. Published act cards are exported from the
Django backend as JSON; the site does not read the backend database at request time.

## Run locally

Requirements: Node.js 20+.

```powershell
$env:ASTRO_TELEMETRY_DISABLED = "1"
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:4321/`. `PUBLIC_API_URL` in `.env` controls whether the optional anonymous join action is shown;
leave it empty to hide that action.

## Update published content

Only acts in the backend's `published` stage are included in its static export. Completing editorial review alone does not
make an act visible on this static site.

From the backend repository, export the published acts and registry rating:

```powershell
make export
```

Then from this directory, copy that export into the frontend:

```powershell
npm run sync-content
npm run dev
```

By default, the sync script reads `vozrazhayu-backend/export/` next to this repository. Set `BACKEND_EXPORT_DIR` if the
backend export is elsewhere. The sync replaces the generated act JSON set, removing stale files; an empty export produces
an empty catalog rather than sample data.

## Validate and build

```powershell
npm run check
npm run build
```

The static output is written to `dist/`. Run the sync command after editing backend content and before building the site.
The locally bundled Onest font avoids browser requests to a third-party font service.

## Product constraints

- The letter is assembled in the browser and is never sent to or stored by the server.
- Anonymous joining only updates an aggregate counter; it is not an official appeal.
- Enacted acts do not have an objection action or a letter route.
- Do not add made-up act or registry data to fill an empty state.

See [docs/PROJECT_STATUS.md](./docs/PROJECT_STATUS.md) for completed work, the current content-sync blocker, and the next
steps.
