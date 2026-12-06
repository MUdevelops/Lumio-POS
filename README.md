# Lumio POS

Offline-first point-of-sale and business management app for Windows. Works fully without internet, saves every sale locally, and can optionally back up and sync to the cloud when online.

## Features

- Sales screen with barcode scan, discounts, tax, split payments, hold/resume bills and returns
- Products with variants, categories, low-stock alerts and optional expiry tracking
- Customers with udhaar (credit) ledger, purchase history and loyalty points
- Suppliers, purchase orders and stock-in
- Cash register shifts, expenses and daily cash summary
- 80mm / 58mm thermal receipts, PDF and WhatsApp share
- Reports with CSV / PDF export
- Staff roles (admin, manager, cashier) with PIN login
- Business presets: retail, restaurant, pharmacy, salon

## Tech stack

React + Vite, Electron, SQLite (better-sqlite3), Zustand, React Router.
Brand colors: navy `#0B1220`, blue `#2F6BFF`, gold `#FFC933`.

## Getting started

```bash
npm install
npm run test:db   # applies the schema to an in-memory database
npm run dev       # Vite + Electron
npm run pack      # build the Windows installer
```

## Project structure

```
electron/     main process, IPC, SQLite connection, migrations, backups
src/          React app (features, core utilities, assets)
public/       favicons and web manifest
build/        Windows installer icons
```

Money is stored as integer minor units, stock is an append-only ledger, and the database runs in WAL mode with `synchronous = FULL` plus automatic backups, so a crash or power cut does not lose committed sales.
