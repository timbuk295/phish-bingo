import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { setForSong, stages } from '../../../../game/sets';
import { username, usernameKey } from '../../../../game/username';
import { bump, currentGame, fail, isHost, songById } from '../../../../server/game';
import { loadStatus } from '../../../../server/host';
import { prisma } from '../../../../server/prisma';

const input = z.discriminatedUnion('type', [
  z.object({ type: z.literal('play'), songId: z.number().int().refine((id) => songById.has(id)) }),
  z.object({ type: z.literal('undo'), songId: z.number().int() }),
  z.object({ type: z.literal('set'), label: z.enum(stages) }),
  z.object({ type: z.literal('auto'), on: z.boolean() }),
  z.object({ type: z.literal('rename'), playerId: z.string(), username }),
  z.object({ type: z.literal('remove'), playerId: z.string() }),
]);

export async function POST(request: Request) {
  if (!(await isHost())) return fail('Sign in as the host first.', 401);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('That did not work.');
  const game = await currentGame();
  if (!game) return fail('No game is set up yet.', 404);

  const action = parsed.data;
  const gameId = game.id;
  try {
    await prisma.$transaction(async (tx) => {
      const { ignoredSongIds } = await tx.game.update({ where: { id: gameId }, data: bump });
      if (action.type === 'play') {
        await tx.play.createMany({
          data: [{ gameId, songId: action.songId, setLabel: setForSong(game.setLabel), ...(game.feedSongIds.includes(action.songId) && { listedAt: new Date() }) }],
          skipDuplicates: true,
        });
        await tx.game.update({ where: { id: gameId }, data: { ignoredSongIds: ignoredSongIds.filter((id) => id !== action.songId) } });
      } else if (action.type === 'undo') {
        await tx.play.deleteMany({ where: { gameId, songId: action.songId } });
        await tx.game.update({ where: { id: gameId }, data: { ignoredSongIds: [...new Set([...ignoredSongIds, action.songId])] } });
      } else if (action.type === 'set') {
        await tx.game.update({ where: { id: gameId }, data: { setLabel: action.label, setStartedAt: new Date() } });
      } else if (action.type === 'auto') {
        await tx.game.update({ where: { id: gameId }, data: { autoSongs: action.on } });
      } else {
        const player = await tx.player.findUniqueOrThrow({ where: { id: action.playerId, gameId } });
        if (action.type === 'rename') {
          const names = { nickname: action.username, nicknameKey: usernameKey(action.username) };
          await tx.player.update({ where: { id: player.id }, data: names });
          if (player.accountId) await tx.account.update({ where: { id: player.accountId }, data: { username: names.nickname, usernameKey: names.nicknameKey } });
        } else {
          if (player.accountId) await tx.account.update({ where: { id: player.accountId }, data: { blocked: true } });
          await tx.player.delete({ where: { id: player.id } });
        }
      }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return fail('That username is taken.', 409);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') return fail('That player is no longer in the game.', 404);
    throw error;
  }
  return Response.json(await loadStatus());
}
