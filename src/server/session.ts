import 'server-only';
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { sendCode } from './email';
import { prisma } from './prisma';

const cookieName = 'pb_player';
const days = 365;
const minute = 60_000;
const codeMinutes = 10;
const maxAttempts = 5;
// Stays under the mail provider's limit of 400 an hour.
const maxCodesPerHour = 380;
// Generous, because a whole arena can share a few addresses.
const maxCodesPerAddress = 60;

export const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const sign = (email: string, code: string) => createHmac('sha256', `login:${process.env.HOST_KEY}`).update(`${email}:${code}`).digest('hex');
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function currentSession() {
  const token = (await cookies()).get(cookieName)?.value;
  return token ? prisma.session.findUnique({ where: { tokenHash: hash(token) }, include: { account: true } }) : null;
}

export async function currentAccount() {
  const account = (await currentSession())?.account;
  return account && !account.blocked ? account : null;
}

export async function requestCode(email: string): Promise<string | null> {
  const now = Date.now();
  const hourAgo = new Date(now - 60 * minute);
  const address = (await headers()).get('x-nf-client-connection-ip');
  const ipHash = address ? hash(`ip:${address}`).slice(0, 32) : null;
  const [last, hourly, fromAddress] = await Promise.all([
    prisma.loginCode.findUnique({ where: { email } }),
    prisma.loginCode.count({ where: { sentAt: { gt: hourAgo } } }),
    ipHash ? prisma.loginCode.count({ where: { ipHash, sentAt: { gt: hourAgo } } }) : 0,
  ]);
  if (last && now - last.sentAt.getTime() < minute) return 'We just sent you a code. You can ask for another in a minute.';
  if (hourly >= maxCodesPerHour || fromAddress >= maxCodesPerAddress) return 'A lot of people are logging in right now. Try again in a few minutes.';

  const code = String(randomInt(1_000_000)).padStart(6, '0');
  const data = { codeHash: sign(email, code), attempts: 0, ipHash, sentAt: new Date(now), expiresAt: new Date(now + codeMinutes * minute) };
  await prisma.loginCode.upsert({ where: { email }, create: { email, ...data }, update: data });
  try {
    await sendCode(email, code);
  } catch (error) {
    console.error('Could not send a login code:', error instanceof Error ? error.message.replaceAll(email, '[email]') : 'unknown error');
    await prisma.loginCode.deleteMany({ where: { email } });
    return 'We couldn’t send the email. Check the address and try again.';
  }
  return null;
}

export async function checkCode(email: string, code: string): Promise<string | null> {
  // Counts the attempt first, so guesses sent at the same moment cannot slip past the limit.
  const { count } = await prisma.loginCode.updateMany({
    where: { email, attempts: { lt: maxAttempts }, expiresAt: { gt: new Date() } }, data: { attempts: { increment: 1 } },
  });
  if (!count) return 'That code has expired. Ask for a new one.';
  const saved = await prisma.loginCode.findUnique({ where: { email } });
  if (!saved || !same(saved.codeHash, sign(email, code))) return 'That code isn’t right. Check it and try again.';
  const used = await prisma.loginCode.deleteMany({ where: { email, codeHash: saved.codeHash } });
  if (!used.count) return 'That code has already been used. Ask for a new one.';

  const account = await prisma.account.findUnique({ where: { email } });
  if (account?.blocked) return 'This account can’t play. Email info@phish.bingo if you think that’s a mistake.';
  const token = randomBytes(32).toString('base64url');
  await prisma.session.create({ data: { tokenHash: hash(token), email, accountId: account?.id } });
  (await cookies()).set(cookieName, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * days,
  });
  return null;
}

export async function logOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(cookieName);
}
