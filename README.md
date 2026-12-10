# emmanueljacob.github.io

Static website for Emmanuel Jacob / JAY C O B FINANCIAL SERVICES, served
by **GitHub Pages**.

## ⚠️ The API does not live in this repository

The pages here call the live API at

```
https://emmanueljacobgithubio-production.up.railway.app/api
```

which is served by the **[`emmanuel-jacob-backend`](https://github.com/wwwemmanueljacob-png/emmanuel-jacob-backend)**
repository (Supabase-backed). Read that repository's README for setup,
environment variables and deployment.

### Deprecated files in this repository

These files are **not used in production** and must not be deployed:

| File | Why it is here |
|---|---|
| `server.js` | Legacy in-memory demo server (data lost on restart, plaintext passwords). Deprecated — see the banner at the top of the file |
| `src/routes/*` | An older Supabase/JWT route set that `server.js` never mounts |
| `calculator.js` | Not referenced by any `<script src>` in the pages |

If you are looking for backend code, open `emmanuel-jacob-backend`
instead. Once that repository is confirmed as the only API, these files
can be deleted.

## Repository layout

| Path | Purpose |
|---|---|
| `index.html` | Marketing site + customer login/register/loan application |
| `admin-login.html` | Admin login + admin dashboard (single-file app) |
| `dashboard.html` | Customer dashboard (single-file app) |
| `assets/` | Images |
| `.github/workflows/ci.yml` | Syntax-checks all JS on push/PR |

The HTML pages are intentionally self-contained (inline CSS + JS) so they
work as-is on GitHub Pages. Shared logic (API client, HTML escaping) is
duplicated between them — a future refactor should extract common
modules.

## Local development

Any static file server works, e.g.:

```bash
npx serve .
# or
python3 -m http.server 8080
```

Note: the pages call the production API directly, so logging in locally
talks to the live backend.

## Checks

```bash
npm ci
npm run check   # node --check server.js
```

CI runs the same syntax check over every JS file on each push/PR.
