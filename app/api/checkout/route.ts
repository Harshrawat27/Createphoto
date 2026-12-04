import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { createCheckoutSession } from '@/lib/dodo-payment';
import { SUBSCRIPTION_PLANS } from '@/lib/pricing';
import { getLifetimeTierState, getStoreUser } from '@/lib/store';

// Body: { plan: 'lifetime' | 'pro' | 'ultra' }
// The product is chosen on the server, so nobody can pay an old tier price.
export async function POST(req: Request) {
  const { plan } = await req.json().catch(() => ({ plan: null }));

  const session = await auth.api.getSession({ headers: new Headers(await headers()) });
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Sign in to continue' }, { status: 401 });
  }
  const user = await getStoreUser(session.user.id);
  if (!user) return NextResponse.json({ error: 'Account not found' }, { status: 404 });

  let productId: string;
  const metadata: Record<string, string> = { plan: String(plan) };

  if (plan === 'lifetime') {
    if (user.hasLifetime) {
      return NextResponse.json({ error: 'You already own the lifetime pack' }, { status: 400 });
    }
    const state = await getLifetimeTierState();
    productId = state.tier.productId;
    metadata.tier = state.tier.id;
  } else if (plan === 'pro' || plan === 'ultra') {
    const key = plan === 'pro' ? 'PRO' : 'ULTRA';
    if (user.plan === key) {
      return NextResponse.json({ error: 'You are already on this plan' }, { status: 400 });
    }
    productId = SUBSCRIPTION_PLANS[key].productId;
  } else {
    return NextResponse.json({ error: 'Unknown plan' }, { status: 400 });
  }

  if (!productId) {
    return NextResponse.json({ error: 'This plan is not configured yet' }, { status: 500 });
  }

  try {
    const checkout = await createCheckoutSession(
      productId,
      { id: user.id, email: user.email, name: user.name || undefined },
      metadata
    );
    return NextResponse.json({ url: checkout.checkout_url });
  } catch (error) {
    const e = error as { status?: number; message?: string };
    console.error('Error creating checkout session:', productId, e?.status, e?.message);
    return NextResponse.json(
      {
        error: 'Could not start checkout. Try again.',
        // Provider reason (no secrets) so failures can be diagnosed from the browser.
        detail: { status: e?.status ?? null, message: String(e?.message ?? '').slice(0, 300), mode: process.env.DODO_PAYMENTS_ENVIRONMENT || 'test_mode (default)' },
      },
      { status: 500 }
    );
  }
}
