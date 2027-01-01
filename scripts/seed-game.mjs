// Creates or updates tonight's game. Players, boards, and plays are kept.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const game = {
  showId: '1791397588',
  showDate: '2027-01-01',
  venue: 'Madison Square Garden',
  city: 'New York, NY',
  lockAt: new Date(process.env.LOCK_AT ?? '2027-01-01T19:30:00-05:00'),
};
await prisma.game.upsert({ where: { showId: game.showId }, create: game, update: { ...game, version: { increment: 1 } } });
console.log(`Game ready: ${game.showDate}, locks ${game.lockAt.toISOString()}`);
await prisma.$disconnect();
