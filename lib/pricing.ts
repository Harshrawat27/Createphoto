// Single source of truth for prices, seats and product IDs.

export type LifetimeTier = {
  id: 'tier1' | 'tier2' | 'tier3';
  price: number; // USD
  seats: number | null; // null = unlimited (final tier)
  productId: string;
};

export const LIFETIME_TIERS: LifetimeTier[] = [
  { id: 'tier1', price: 4.99, seats: 10, productId: 'pdt_0NtL2onnnKOqqrIahlHci' },
  { id: 'tier2', price: 7.99, seats: 20, productId: 'pdt_0NtL2xNQy4gMV13xWG7fM' },
  { id: 'tier3', price: 9.99, seats: null, productId: 'pdt_0NtL6hYOVxB8I9zY42QyY' },
];

export const LIFETIME_PRODUCT_IDS = LIFETIME_TIERS.map((t) => t.productId);

export type TierState = {
  tier: LifetimeTier;
  tierIndex: number;
  seatsLeftInTier: number | null;
  nextTier: LifetimeTier | null;
  sold: number;
};

/** Works out the live price from how many lifetime packs have sold. */
export function getTierState(sold: number): TierState {
  let start = 0;
  for (let i = 0; i < LIFETIME_TIERS.length; i++) {
    const tier = LIFETIME_TIERS[i];
    if (tier.seats === null || sold < start + tier.seats) {
      return {
        tier,
        tierIndex: i,
        seatsLeftInTier: tier.seats === null ? null : start + tier.seats - sold,
        nextTier: LIFETIME_TIERS[i + 1] ?? null,
        sold,
      };
    }
    start += tier.seats;
  }
  const last = LIFETIME_TIERS[LIFETIME_TIERS.length - 1];
  return { tier: last, tierIndex: LIFETIME_TIERS.length - 1, seatsLeftInTier: null, nextTier: null, sold };
}

// Weekly drop subscriptions (existing Dodo products, now $10 and $20)
export const SUBSCRIPTION_PLANS = {
  PRO: {
    name: 'Weekly 20',
    price: 10,
    regularPrice: 15,
    hooksPerWeek: 20,
    productId: process.env.NEXT_PUBLIC_DODO_PRO_PRODUCT_ID ?? '',
  },
  ULTRA: {
    name: 'Weekly 100',
    price: 20,
    regularPrice: 30,
    hooksPerWeek: 100,
    productId: process.env.NEXT_PUBLIC_DODO_ULTRA_PRODUCT_ID ?? '',
  },
} as const;

/** Early subscription pricing ends at a fixed moment (it does not reset per visitor). */
export const EARLY_PRICING_ENDS = new Date('2026-12-11T23:59:59+05:30');

export function isEarlyPricing(now = new Date()) {
  return now < EARLY_PRICING_ENDS;
}

export const formatUsd = (n: number) => `$${n % 1 === 0 ? n : n.toFixed(2)}`;
