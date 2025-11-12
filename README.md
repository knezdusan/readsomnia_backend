# readsOmnia - roscrp

Node.js/Express API (with scraping) backend used by the ReadsOmnia project.

This repository contains API endpoints, database helpers, scrapers, and image uploads (Cloudinary).

## Quick overview
- Entry point: `app.js` (Express server)
- Routes: `/scrp`, `/api`, `/util`, `/tst`
- Database: MySQL via `mysql2` connection pool (`utils/db.js`)
- Cloudinary helper: `modules/cloudinary.js`
- Utilities: `utils/*` and `modules/scrp/*`

## Setup
1. Copy `.env.example` to `.env` and fill in the values. Do NOT commit `.env`.
2. Install dependencies:

```bash
npm ci
```

3. Run in development:

```bash
npm run dev
```

or production:

```bash
npm start
```

## Important notes before publishing
- This repository previously contained a plaintext database credential in `utils/db_orb.js`. That file has been sanitized: it is now disabled by default and reads credentials from environment variables. If you previously pushed secrets, rotate them.
- Review `.env.example` and ensure no real secrets are committed.
- Consider adding tests, linting (ESLint), and CI before presenting publicly.

## How to run a quick syntax check (local)
You can run a Node syntax check for key files with:

```bash
node --check app.js modules/cloudinary.js utils/db_orb.js utils/db.js controllers/api.js
```

Note: `node --check` verifies syntax without executing top-level code in supported Node.js versions.

## Publishing
1. Initialize a git repo (if not already): `git init`
2. Add a `.gitignore` (this repo already includes one).
3. Create a GitHub repo and push. Prefer `main` as default branch.

## License
MIT.