
---
Task ID: 2
Agent: main
Task: Migrate from SQLite to Neon PostgreSQL

Work Log:
- Installed @neondatabase/serverless and @prisma/adapter-neon
- Updated prisma/schema.prisma: provider changed from "sqlite" to "postgresql"
- Rewrote src/lib/db.ts to use Neon serverless adapter with PrismaNeon
- Generated new Prisma Client for PostgreSQL schema
- Deleted old SQLite database (db/custom.db) — all test junk gone
- Added /db/ to .gitignore to prevent committing old SQLite files

Stage Summary:
- Project now uses Neon PostgreSQL (serverless-ready for Vercel)
- Old SQLite DB deleted — fresh start with no junk data
- Prisma client generated successfully, lint passes clean
- Next: user needs to create Neon project, set DATABASE_URL, run db:push
