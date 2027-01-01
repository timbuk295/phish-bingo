-- Supabase can expose tables through a public API. With row level security on and no
-- policies, only the app's own database connection can read them.
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bingo_cards" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bingo_squares" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "games" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "players" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "player_squares" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "plays" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
