# Ground Reality

Ground Reality is a civic intelligence frontend prototype. All data is synthetic and clearly labelled.

## Technology stack

Frontend: React, TypeScript, Tailwind CSS, Recharts, React Router, Leaflet.
Backend: FastAPI, SQLAlchemy, PostgreSQL/PostGIS (in progress).

## Local development

```bash
npm install
npm run dev
```

## Type check

```bash
npm run typecheck
```

## Production build

```bash
npm run build
```

## Production preview

```bash
npm run preview
```

## GitHub Pages deployment

The project uses HashRouter and a configurable Vite base path.

For a repository named `constituency-pulse`, the site is served from:

`https://USERNAME.github.io/constituency-pulse/`

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds and deploys the application.

To build locally with the same base path:

```bash
VITE_BASE_PATH=/constituency-pulse/ npm run build
```

For a user or organization site, set:

```bash
VITE_BASE_PATH=/ npm run build
```

## Backend limitations

GitHub Pages hosts static frontend files only. The FastAPI backend and PostgreSQL database are not deployed by this workflow. The production frontend uses demo data when `VITE_API_BASE_URL` is empty.

## Troubleshooting

- Blank page: check the Vite `base` value and generated asset paths in `dist/index.html`.
- Nested route refresh failure: confirm HashRouter is used.
- Missing assets: check case-sensitive filenames.
- Backend errors: the frontend falls back to synthetic demo data when no API URL is configured.