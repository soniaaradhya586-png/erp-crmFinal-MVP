# Retail Billing MVP

This repository is a mobile-first retail ERP/CRM MVP for small shops. The current build is a Next.js web app with a Prisma backend schema scaffold and local-first browser storage for MVP workflows.

## Structure

- `frontend/`: Next.js app for dashboard, billing, customers, products, bills, settings, and first-login shop setup.
- `backend/`: Prisma schema and backend data model scaffolding.
- `PLAN.md`: Current roadmap and next priorities.
- `AGENTS.md`: Project rules and implementation guidance.

## Current Scope

- Single-admin login configured by environment variables
- First-login shop setup flow at `/setup`
- Shop profile management in Settings
- Billing-focused UI scaffold
- Customer and udhaar tracking scaffold
- Product and stock scaffold
- Bills and payment summary scaffold
- Per-login, per-workspace browser storage on each device
- Readable text backup export
- Full local reset back to blank setup state

## Important Notes

- Authentication now uses one admin account configured through environment variables.
- Sessions are signed, but this is still a single-admin MVP setup rather than full user management.
- MVP data is currently stored in browser local storage, not in a real synced backend.
- A new login on a device is taken to shop setup before entering the main workspace.

## Local Run

1. Install dependencies with `npm.cmd install`
2. Copy `frontend/.env.example` to `frontend/.env.local` and set real admin values
3. Copy `backend/.env.example` to `backend/.env`
4. Run `npm.cmd run prisma:generate`
5. Run `npm.cmd run dev`
6. Open `http://localhost:3000`

Login flow:

1. Sign in with the configured admin password
2. Optionally enter the admin name you want shown inside the UI
3. The app redirects to `/setup` for first-time local workspaces
4. Save the shop profile to enter the dashboard

## Run On Mobile Over Local Network

This project currently runs as a Next.js web app. There is no separate backend server to start for the MVP demo flow, so the main thing you need is to expose the frontend on your local network.

1. Make sure your laptop and phone are connected to the same Wi-Fi network
2. Start the app with `npm.cmd run dev:mobile`
3. Find your laptop's local IPv4 address with `ipconfig`
4. Look for the active Wi-Fi adapter and copy the `IPv4 Address` value
5. Open `http://YOUR_IPV4_ADDRESS:3000` on your phone

Example:

- If your laptop IP is `192.168.1.7`, open `http://192.168.1.7:3000`

Important:

- If Windows Firewall asks for access, allow it on `Private networks`
- `localhost:3000` only works on the same machine, not on your phone
- Data is stored per login and workspace in that browser on that device
- Reset data clears the saved workspace and sends the user back to first-time setup

## Vercel Deployment

1. Import the repository into Vercel from GitHub
2. Set the project `Root Directory` to `frontend`
3. Confirm Vercel uses `frontend/vercel.json`
4. Add these environment variables in Vercel for Production and Preview
5. `ADMIN_WORKSPACE_SLUG`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`
6. Add `ADMIN_DISPLAY_NAME` if you want a fixed default name in the UI
7. Deploy and use the stable production URL for real shop usage

Notes for deployment:

- The Next.js build output must come from `frontend/.next`
- If Vercel points at the repo root, it looks for `.next/routes-manifest.json` in the wrong place and the deployment fails
- Browser data stays tied to the site origin, so using changing preview URLs creates separate local data stores
- This MVP still does not sync data across devices because shop data stays in browser local storage

## Settings And Setup Behavior

- Shop profile appears at the top of Settings
- Backup exports as a readable `.txt` file instead of raw JSON
- Reset removes all locally saved workspace data for the current login on the current device
- First-time local logins must complete shop setup before using the dashboard

## Notes

- The Next.js app is served from `frontend/`.
- The Prisma schema is read from `backend/prisma/schema.prisma`.
- Local storage is currently the active data layer for the user-facing MVP flow.

## Next Recommended Work

- Replace single-admin auth with real multi-user authentication
- Add real database persistence and migrations
- Sync app state to backend instead of browser-only storage
- Add import or restore support for exported backups
- Add printable bill generation and stronger sales history persistence
