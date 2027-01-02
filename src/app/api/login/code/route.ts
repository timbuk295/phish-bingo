import { z } from 'zod';
import { fail } from '../../../../server/game';
import { requestCode } from '../../../../server/session';

const input = z.object({ email: z.string().trim().toLowerCase().email().max(254) });

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('Enter a valid email address.');
  const problem = await requestCode(parsed.data.email);
  return problem ? fail(problem, 429) : Response.json({ ok: true });
}
