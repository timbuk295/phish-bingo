-- CreateTable
CREATE TABLE "games" (
    "id" TEXT NOT NULL,
    "showId" TEXT NOT NULL,
    "showDate" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "lockAt" TIMESTAMPTZ(3) NOT NULL,
    "setLabel" TEXT,
    "setStartedAt" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "players" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "nicknameKey" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "player_squares" (
    "playerId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "songId" INTEGER NOT NULL,

    CONSTRAINT "player_squares_pkey" PRIMARY KEY ("playerId","position")
);

-- CreateTable
CREATE TABLE "plays" (
    "id" SERIAL NOT NULL,
    "gameId" TEXT NOT NULL,
    "songId" INTEGER NOT NULL,
    "setLabel" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plays_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "games_showId_key" ON "games"("showId");

-- CreateIndex
CREATE UNIQUE INDEX "players_tokenHash_key" ON "players"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "players_gameId_nicknameKey_key" ON "players"("gameId", "nicknameKey");

-- CreateIndex
CREATE UNIQUE INDEX "player_squares_playerId_songId_key" ON "player_squares"("playerId", "songId");

-- CreateIndex
CREATE UNIQUE INDEX "plays_gameId_songId_key" ON "plays"("gameId", "songId");

-- AddForeignKey
ALTER TABLE "players" ADD CONSTRAINT "players_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "player_squares" ADD CONSTRAINT "player_squares_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plays" ADD CONSTRAINT "plays_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

