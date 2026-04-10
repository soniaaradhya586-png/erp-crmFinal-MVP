# Retail ERP CRM MVP Plan

Date: 2026-04-09

## Current Product State

The repository is no longer greenfield. The current build already includes:

- Next.js app structure in `frontend/`
- Prisma schema scaffold in `backend/`
- Local admin login scaffold
- First-login shop setup flow
- Dashboard, billing, customers, products, bills, and settings screens
- Per-login local storage on the device
- Readable backup export
- Full local reset back to blank setup

## Product Goal

Ship one simple, mobile-first system for small retail shops to manage billing, udhaar, stock, and daily shop operations without spreadsheet-heavy work.

## MVP Principles

- Mobile-first and fast on phone browsers
- Local-first until real persistence is ready
- Admin-only in the current MVP stage
- Simple flows over broad feature coverage
- Fast billing and payment collection over deep ERP complexity

## Explicitly Out Of Scope For Current MVP

- Full accounting and ledger systems
- Payroll and HR
- Complex multi-role permission models
- Heavy analytics dashboards
- Advanced workflow automation
- Manufacturing or production planning

## Current Delivery Priorities

### 1. Billing Core

Objective:

- Make billing fast enough for real counter use.

Priority scope:

- Faster product search and item selection
- Better cart editing flow
- Cleaner bill confirmation flow
- Printable or shareable bill output

### 2. Customers And Udhaar

Objective:

- Help owners track pending payments without extra tools.

Priority scope:

- Cleaner customer ledger view
- Better payment entry flow
- Reminder status and follow-up improvements
- WhatsApp-oriented reminder actions

### 3. Stock

Objective:

- Keep daily stock visibility simple and usable.

Priority scope:

- Product CRUD completion
- Better low-stock handling
- Manual stock correction improvements
- Reorder suggestions that are actually useful

### 4. Settings, Onboarding, And Safety

Objective:

- Reduce setup friction and make local-first data safer.

Priority scope:

- Better first-login onboarding
- Restore or import flow for backups
- Safer reset confirmations
- Clearer workspace identity handling

### 5. Persistence And Real Auth

Objective:

- Move from local demo scaffolding to a usable data foundation.

Priority scope:

- Replace local login scaffold with real authentication
- Add persistent backend storage
- Introduce migrations and stable data ownership
- Prepare sync strategy for local-first behavior

## Suggested Versioning

### v0.1 Current State

- Local-first MVP scaffold with core retail screens, setup flow, readable backup, and local reset.

### v0.2 Data Foundation

- Real authentication
- Persistent database writes
- Migration workflow
- Account or workspace ownership rules

### v0.3 Billing And Bills

- More complete billing UX
- Printable bill output
- Stronger bill history persistence

### v0.4 Customers And Collections

- Better udhaar tracking
- Payment follow-up tools
- Reminder improvements

### v0.5 Stock And Stabilization

- Stronger stock workflows
- Validation hardening
- Mobile QA and UAT cleanup

### v1.0 MVP Release

- Stable end-to-end billing, udhaar, stock, settings, and onboarding experience for controlled real users

## Exit Criteria For MVP

- A new admin can sign in, set up shop details, and start using the app without developer help.
- Billing, customer balances, and stock views work cleanly on mobile.
- Reset and backup behaviors are understandable and safe.
- Core data no longer depends only on browser local storage.
- Main user journeys are stable enough for real pilot usage.

## Success Metrics

- New shop setup takes less than 5 minutes.
- Daily billing can be completed from mobile without layout friction.
- Owners can check pending udhaar without external sheets for the main flow.
- Low-stock items are visible early enough to support reorder decisions.
- Users can export a readable backup without assistance.

## Post-MVP Candidates

- Installable PWA behavior
- Offline sync with backend
- Multi-user roles
- Payment gateway integration
- Restore flow from exported backup
- Hindi-friendly labels and copy
