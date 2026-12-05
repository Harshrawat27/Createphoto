import prisma from '@/lib/prisma';
import { getTierState } from '@/lib/pricing';

type VideoAccess = 'LIFETIME' | 'PRO' | 'ULTRA';

export async function getLifetimeTierState() {
  const sold = await prisma.user.count({ where: { hasLifetime: true } });
  return getTierState(sold);
}

type AccessUser = { hasLifetime: boolean; plan: 'FREE' | 'PRO' | 'ULTRA' };

/**
 * The main pack is free for every signed-in user. Set to false to put it back
 * behind the lifetime purchase (checkout and webhook code are still in place).
 */
export const PACK_IS_FREE = true;

/** Which video groups a user can download. */
export function allowedAccess(user: AccessUser): VideoAccess[] {
  const allowed: VideoAccess[] = [];
  if (PACK_IS_FREE || user.hasLifetime || user.plan === 'PRO' || user.plan === 'ULTRA') allowed.push('LIFETIME');
  if (user.plan === 'PRO' || user.plan === 'ULTRA') allowed.push('PRO');
  if (user.plan === 'ULTRA') allowed.push('ULTRA');
  return allowed;
}

export async function getStoreUser(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, image: true, hasLifetime: true, plan: true, subscriptionId: true },
  });
}
