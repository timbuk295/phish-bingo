import { z } from 'zod';
import { giveBoard } from '../../../../server/board';
import { currentGame, fail } from '../../../../server/game';
import { prisma } from '../../../../server/prisma';
import { checkCode } from '../../../../server/session';

const input = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  code: z.string().transform((value) => value.replace(/\D/g, '')).pipe(z.string().length(6)),
});

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Enter the 6-digit code from the email.');
  const problem = await checkCode(parsed.data.email, parsed.data.code);
  if (problem) return fail(problem, 401);
  const [game, account] = await Promise.all([currentGame(), prisma.account.findUnique({ where: { email: parsed.data.email } })]);
  if (game && account) await giveBoard(game, account);
  return Response.json({ ok: true });
}
