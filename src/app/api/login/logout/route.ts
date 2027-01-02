import { logOut } from '../../../../server/session';

export async function POST() {
  await logOut();
  return Response.json({ ok: true });
}
