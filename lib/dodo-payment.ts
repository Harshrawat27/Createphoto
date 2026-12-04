import DodoPayments from 'dodopayments';

const client = new DodoPayments({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
  environment:
    (process.env.DODO_PAYMENTS_ENVIRONMENT as 'test_mode' | 'live_mode') ||
    'test_mode',
  webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_SECRET,
});

export const createCheckoutSession = async (
  productId: string,
  user: { id: string; email: string; name?: string },
  extraMetadata: Record<string, string> = {}
) => {
  return client.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    customer: {
      email: user.email,
      ...(user.name && { name: user.name }),
    },
    metadata: { userId: user.id, productId, ...extraMetadata },
    ...(process.env.NEXT_PUBLIC_APP_URL && {
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`,
    }),
  });
};

export { client as dodoClient };
