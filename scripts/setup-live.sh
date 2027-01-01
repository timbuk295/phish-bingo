#!/bin/sh
# Sets up the live database using .env.live. Safe to run again: it keeps players and songs.
set -e
DATABASE_URL=$(sed -n 's/^DATABASE_URL="\(.*\)"$/\1/p' .env.live)
case "$DATABASE_URL" in
  postgres*:6543/*) ;;
  *) echo 'Paste the Supabase "Transaction pooler" address (port 6543) into DATABASE_URL in .env.live'; exit 1 ;;
esac
# Database changes need the session connection, which is the same address on port 5432.
export DATABASE_URL=$(printf %s "$DATABASE_URL" | sed 's/:6543/:5432/; s/?.*//')
npx prisma migrate deploy
node scripts/seed-game.mjs
