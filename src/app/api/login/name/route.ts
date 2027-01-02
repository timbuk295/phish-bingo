import { Prisma } from '@prisma/client';
import { username, usernameHelp, usernameKey } from '../../../../game/username';
import { giveBoard } from '../../../../server/board';
import { currentGame, fail, loadMe } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';
import { currentSession } from '../../../../server/session';

export async function POST(request: Request) {
  const session = await currentSession();
  if (!session) return fail('Log in first.', 401);
  if (session.account) return Response.json(await loadMe());
  const parsed = username.safeParse((await request.json().catch(() => null))?.username);
  if (!parsed.success) return fail(usernameHelp);
  try {
    const account = await prisma.account.create({
      data: { email: session.email, username: parsed.data, usernameKey: usernameKey(parsed.data) },
    });
    await prisma.session.updateMany({ where: { email: session.email, accountId: null }, data: { accountId: account.id } });
    const game = await currentGame();
    if (game) await giveBoard(game, account);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return fail('That username is taken. Try another.', 409);
    throw error;
  }
  return Response.json({ ok: true });
}
