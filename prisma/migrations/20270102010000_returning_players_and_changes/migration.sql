-- One phone keeps the same private ID from show to show.
DROP INDEX "players_tokenHash_key";
CREATE INDEX "players_tokenHash_idx" ON "players"("tokenHash");
CREATE UNIQUE INDEX "players_gameId_tokenHash_key" ON "players"("gameId", "tokenHash");

CREATE TABLE "board_changes" (
    "id" SERIAL NOT NULL,
    "playerId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "fromSongId" INTEGER NOT NULL,
    "toSongId" INTEGER NOT NULL,
    "stage" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "board_changes_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "board_changes_playerId_idx" ON "board_changes"("playerId");
ALTER TABLE "board_changes" ADD CONSTRAINT "board_changes_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "players"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "board_changes" ENABLE ROW LEVEL SECURITY;
