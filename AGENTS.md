# AGENTS.md

## Project Overview

This repository is a mobile-first retail ERP/CRM MVP for small shops in India.

Goal:

- Help shopkeepers manage billing, udhaar, stock, and daily shop activity with a simple interface that works well on mobile browsers.

Current implementation:

- `frontend/`: Next.js app for billing, customers, dashboard, bills, products, settings, and first-login shop setup.
- `backend/`: Prisma schema and backend data model scaffolding.
- MVP app data is currently stored in browser local storage per login and workspace on each device.
- Authentication is still a local admin-session scaffold and is not production-ready.

Current stack:

- Next.js
- React
- TypeScript
- Prisma
- PostgreSQL schema scaffolding

## Core Principles

1. Keep everything simple.
2. Prioritize speed over complexity.
3. UI should feel minimal and familiar.
4. Mobile-first design only.
5. Build for real shopkeeper usage, not demo-only polish.

## What Not To Build

- No complex accounting features.
- No heavy dashboards.
- No over-engineering.
- No features that do not clearly save time or increase collections.

## Core Features

### 1. Billing

- Fast product selection
- Add or remove quantity quickly
- Select customer
- Payment modes: Cash / UPI / Udhaar

### 2. Customers And Udhaar

- Track pending payments
- Add payment entries
- Keep reminder-ready customer records

### 3. Stock

- Add and edit products
- Track quantity
- Show low-stock alerts

### 4. Dashboard

- Today's sales
- Total udhaar
- Low stock items

### 5. Settings And Setup

- First login asks for shop information before entering the workspace
- Settings page keeps shop profile at the top
- Backup export should be readable outside the app
- Reset should clear all local workspace data on the device

## Coding Rules

### Frontend Guidelines

- Keep architecture clean: UI -> lib/service -> data mutation logic.
- Keep components small and reusable.
- Avoid deeply nested JSX.
- Use meaningful variable names.
- Preserve the current mobile-first layout and simple interaction model.

### State Management

- Prefer simple client state.
- Reuse the existing provider-based pattern unless there is a strong reason to change it.
- Keep local storage behavior explicit and predictable.

## Data Rules

- Keep schema simple.
- Use clear column and field names.
- Avoid unnecessary joins and abstractions.
- Prefer local-first flows for the MVP until real persistence is introduced.

## Offline And Local-First Rules

- The app should keep working without a live backend for MVP flows.
- Browser local storage is the current source of truth for demo and MVP behavior.
- Backups must export in a format a normal user can open and read.
- Reset must fully remove saved shop data from the current device for that login.

## UI Guidelines

- Large buttons
- Minimal text
- Clear labels
- Avoid clutter
- Keep settings and onboarding especially plain and low-risk

## Testing Rules

- Test first-login setup flow.
- Test reset removes all saved application data.
- Test backup export opens as a readable file.
- Test mobile layout and tap flow.
- Test local-storage based behavior for multiple logins on the same device.

## Development Priority

1. Billing
2. Customers and udhaar
3. Dashboard
4. Stock
5. Settings and onboarding

## Final Instruction

Always optimize for:

- Speed
- Simplicity
- Real shopkeeper usage

Avoid features that do not directly reduce effort, improve billing speed, or improve payment collection. Do not use emojis in product copy or docs.
