import { NextRequest, NextResponse } from 'next/server';
import { dodoClient } from '@/lib/dodo-payment';
import prisma from '@/lib/prisma';
import { LIFETIME_TIERS } from '@/lib/pricing';

export const dynamic = 'force-dynamic';

type AnyEvent = { type?: string; event_type?: string; data?: any };

const planFromProduct = (productId?: string): 'PRO' | 'ULTRA' | null => {
  if (!productId) return null;
  if (productId === process.env.NEXT_PUBLIC_DODO_PRO_PRODUCT_ID) return 'PRO';
  if (productId === process.env.NEXT_PUBLIC_DODO_ULTRA_PRODUCT_ID) return 'ULTRA';
  return null;
};

export async function POST(req: NextRequest) {
  const body = await req.text();
  const webhookId = req.headers.get('webhook-id');
  const webhookSignature = req.headers.get('webhook-signature');
  const webhookTimestamp = req.headers.get('webhook-timestamp');

  if (!webhookId || !webhookSignature || !webhookTimestamp) {
    return new NextResponse('Missing webhook headers', { status: 400 });
  }

  let event: AnyEvent;
  try {
    event = dodoClient.webhooks.unwrap(body, {
      headers: {
        'webhook-id': webhookId,
        'webhook-signature': webhookSignature,
        'webhook-timestamp': webhookTimestamp,
      },
    }) as AnyEvent;
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return new NextResponse('Invalid signature', { status: 401 });
  }

  const type = event.type || event.event_type;
  const data = event.data ?? {};
  const userId: string | undefined = data.metadata?.userId;

  try {
    // One-time lifetime pack
    if (type === 'payment.succeeded' && !data.subscription_id) {
      const productIds: string[] = [
        ...(data.product_cart ?? []).map((p: { product_id: string }) => p.product_id),
        data.metadata?.productId,
      ].filter(Boolean);
      const tier = LIFETIME_TIERS.find((t) => productIds.includes(t.productId));

      if (tier && userId) {
        await prisma.user.update({
          where: { id: userId },
          data: {
            hasLifetime: true,
            lifetimePaidAt: new Date(),
            lifetimePrice: typeof data.total_amount === 'number' ? data.total_amount : Math.round(tier.price * 100),
          },
        });
        console.log(`Lifetime pack unlocked for ${userId} (${tier.id})`);
      }
    }

    // Weekly drop subscriptions
    if (type === 'subscription.active' || type === 'subscription.renewed') {
      const plan = planFromProduct(data.product_id);
      if (plan && userId) {
        await prisma.user.update({
          where: { id: userId },
          data: { plan, subscriptionId: data.subscription_id ?? undefined },
        });
      }
    }

    if (
      type === 'subscription.cancelled' ||
      type === 'subscription.expired' ||
      type === 'subscription.failed'
    ) {
      if (userId) {
        await prisma.user.update({
          where: { id: userId },
          data: { plan: 'FREE', subscriptionId: null },
        });
      }
    }
  } catch (error) {
    console.error(`Error handling ${type}:`, error);
    return new NextResponse('Webhook handler error', { status: 500 });
  }

  return NextResponse.json({ received: true });
}
