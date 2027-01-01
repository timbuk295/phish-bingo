import { fail, signInHost } from '../../../../server/game';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.key !== 'string' || !(await signInHost(body.key))) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return fail('That host key is not right.', 401);
  }
  return Response.json({ ok: true });
}
