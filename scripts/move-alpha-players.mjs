// Gives every alpha player an account, keeps their phones logged in, and reserves names from
// private/reserved-players.csv. Safe to run again.
import { existsSync, readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();
const key = (name) => name.toLowerCase();
let accounts = 0;
async function account(username, email) {
  const byName = await db.account.findUnique({ where: { usernameKey: key(username) } });
  if (byName) return byName;
  const byEmail = email && await db.account.findUnique({ where: { email } });
  if (byEmail) return byEmail;
  accounts++;
  return db.account.create({ data: { username, usernameKey: key(username), email: email || null } });
}

// Newest first, so the latest name and email win.
const players = await db.player.findMany({ where: { accountId: null }, orderBy: { createdAt: 'desc' } });
for (const player of players) {
  const owner = await account(player.nickname, player.email?.toLowerCase());
  await db.player.update({ where: { id: player.id }, data: { accountId: owner.id } });
  if (player.tokenHash && owner.email) {
    await db.session.upsert({ where: { tokenHash: player.tokenHash }, create: { tokenHash: player.tokenHash, email: owner.email, accountId: owner.id }, update: {} });
  }
}
const file = 'private/reserved-players.csv';
if (existsSync(file)) {
  for (const line of readFileSync(file, 'utf8').trim().split('\n').slice(1)) {
    const [username, email] = line.split(',');
    await account(username.trim(), email.trim().toLowerCase());
  }
}
console.log(`Moved ${players.length} boards. New accounts: ${accounts}. All accounts: ${await db.account.count()}. Logged-in browsers: ${await db.session.count()}.`);
await db.$disconnect();
