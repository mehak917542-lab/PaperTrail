# PaperTrail

A clean Next.js 14 + Prisma + SQLite starter for managing document-service orders.

## Requirements
- Node.js 20 or newer
- npm

## Run locally (Windows PowerShell)

1. Open this folder in VS Code.
2. Open Terminal > New Terminal.
3. Run:

```powershell
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

4. Open http://localhost:3000

## Useful commands

```powershell
npm run dev       # start development server
npm run db:studio # open Prisma Studio
npm run db:seed   # add sample orders
npm run build     # production build
```

The SQLite database is created at `prisma/dev.db`. The project intentionally has one Next.js app directory: `src/app` (there is no nested `src/app/app`).

If you already have a database you need to keep, back it up before running migrations or replacing an existing project folder.
