# Momchil Todorov — Applied AI portfolio

A static, applied-AI-first portfolio for Momchil Todorov. It presents three projects in retrieval, tool-calling agents and workflow automation:

- **Catalog Copilot** — multimodal product search and comparison with benchmarked retrieval, LangGraph workflows, MCP and an n8n node.
- **AI Store Assistant** — a Gemini-powered store assistant with catalog and policy tools and a scenario-based evaluation suite.
- **n8n Catalog Copilot Node** — a TypeScript community node that exposes catalog search, lookup, comparison and category listing to n8n workflows.

The site is a standalone React application with no WordPress backend. The WordPress/WooCommerce portfolio lives separately at [momchil-portfolio.pages.dev](https://momchil-portfolio.pages.dev) and is linked from the header.

## Routes

`/`, `/work/catalog-copilot/`, `/work/ai-store-assistant/`, `/work/n8n-catalog-copilot/` and `/404/`. Every route is prerendered to static HTML at build time.

## Structure

- `frontend/src/`: layouts, project gallery, case study pages, filtering and contact interactions.
- `frontend/public/content/portfolio.json`: profile, projects, CV reference and case study content. This is the single source of truth for site copy.
- `frontend/public/assets/`: generated project covers, CV DOCX, favicon and Inter font files.
- `scripts/`: production build and prerendering, local preview, simulated-DOM checks and verification.
- `dist/`: build output (not committed). Deploy this directory to any static host.

## Run locally

Use Node.js **24.18.0 or newer** and **pnpm 11.25.0** (pinned in `package.json`). On Windows PowerShell, use `pnpm.cmd` if `pnpm.ps1` is blocked.

```powershell
pnpm.cmd install
pnpm.cmd dev
```

The development server prints the local URL. Press Ctrl+C to stop it.

## Build and verify

```powershell
$env:PUBLIC_SITE_URL = "https://momchil-ai-portfolio.pages.dev"
pnpm.cmd build
pnpm.cmd verify
pnpm.cmd preview
```

`build` bundles React, prerenders every route with `react-dom/server`, and writes canonical and social preview metadata using `PUBLIC_SITE_URL`. Set `PUBLIC_SITE_URL` before building so `verify` can check the canonical URLs and `og:image` tags.

`verify` checks the content contract, required cover images and CV download, prerendered routes and metadata, absence of WordPress or agency-project references, and simulated React DOM behaviour (hydration, gallery navigation, filtering, case routing, focus and error handling). Results are written to `verification.json`.

`preview` serves the built `dist/` at `http://127.0.0.1:4173`.

The automated interaction checks use a simulated DOM. Check the desktop and mobile layouts in a real browser before publishing visual changes.

## Content updates

Edit `frontend/public/content/portfolio.json`, then rebuild and run verification. The validator in `frontend/src/api.js` requires every project to have a slug, path, local cover image and source URL. `verify` also enforces the project order and the profile role.

To replace the CV, put the new DOCX at `frontend/public/assets/momchil-todorov-cv.docx`.

## Deploy

The production origin is `https://momchil-ai-portfolio.pages.dev`. Deploy the `dist/` directory as a static Cloudflare Pages project named `momchil-ai-portfolio` with:

- Build command: `pnpm build`
- Output directory: `dist`
- Environment variable: `PUBLIC_SITE_URL=https://momchil-ai-portfolio.pages.dev`

Cloudflare Pages serves prerendered route directories directly. For direct uploads, build with `PUBLIC_SITE_URL` set and run `wrangler pages deploy dist --project-name momchil-ai-portfolio`.

The `Portfolio build` GitHub Actions workflow runs `pnpm install --frozen-lockfile`, `pnpm build` and `pnpm verify` on pushes to `main` and on pull requests.

## References

- [React](https://react.dev/)
- [Vite](https://vite.dev/guide/)
- [Cloudflare Pages](https://developers.cloudflare.com/pages/)
