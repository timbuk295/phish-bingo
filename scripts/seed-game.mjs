// Creates or updates tonight's game. Players, boards, and plays are kept.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const game = {
  showId: '1791397612',
  showDate: '2027-01-02',
  venue: 'Madison Square Garden',
  city: 'New York, NY',
  lockAt: new Date(process.env.LOCK_AT ?? '2027-01-02T19:30:00-05:00'),
};
await prisma.game.upsert({ where: { showId: game.showId }, 
  // Start well above last night's count, so pages left open overnight accept the new game.
  create: { ...game, version: 1000 }, update: { ...game, version: { increment: 1 } } });
console.log(`Game ready: ${game.showDate}, locks ${game.lockAt.toISOString()}`);
await prisma.$disconnect();
