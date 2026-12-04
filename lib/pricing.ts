// Single source of truth for prices, seats and product IDs.

export type LifetimeTier = {
  id: 'tier1' | 'tier2' | 'tier3';
  price: number; // USD
  seats: number | null; // null = unlimited (final tier)
  productId: string;
};

// Product IDs come from Vercel env vars; the fallbacks are the ViralUGCHook Dodo business's products.
export const LIFETIME_TIERS: LifetimeTier[] = [
  { id: 'tier1', price: 4.99, seats: 10, productId: process.env.NEXT_PUBLIC_DODO_LIFETIME_1_PRODUCT_ID || 'pdt_0NtMkmqTSNqplEPOZfEC7' },
  { id: 'tier2', price: 7.99, seats: 20, productId: process.env.NEXT_PUBLIC_DODO_LIFETIME_2_PRODUCT_ID || 'pdt_0NtMkmslVSAAES1UEp7Ld' },
  { id: 'tier3', price: 9.99, seats: null, productId: process.env.NEXT_PUBLIC_DODO_LIFETIME_3_PRODUCT_ID || 'pdt_0NtMkmufMaIo3P2vvaLbp' },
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

// Monthly plans (existing Dodo products, now $10 and $20). New hooks arrive weekly.
export const SUBSCRIPTION_PLANS = {
  PRO: {
    name: 'Monthly 80',
    price: 10,
    regularPrice: 15,
    hooksPerWeek: 20,
    hooksPerMonth: 80,
    productId: process.env.NEXT_PUBLIC_DODO_PRO_PRODUCT_ID || 'pdt_0NtMkmwoJlkCXew02iGvp',
  },
  ULTRA: {
    name: 'Monthly 400',
    price: 20,
    regularPrice: 30,
    hooksPerWeek: 100,
    hooksPerMonth: 400,
    productId: process.env.NEXT_PUBLIC_DODO_ULTRA_PRODUCT_ID || 'pdt_0NtMkmy9Oud2DslQIIeO9',
  },
} as const;

/** Early subscription pricing ends at a fixed moment (it does not reset per visitor). */
export const EARLY_PRICING_ENDS = new Date('2026-12-11T23:59:59+05:30');

export function isEarlyPricing(now = new Date()) {
  return now < EARLY_PRICING_ENDS;
}

export const formatUsd = (n: number) => `$${n % 1 === 0 ? n : n.toFixed(2)}`;

// Lifetime pack promise: 100 clips, delivered in two halves.
export const PACK_TOTAL = 100;
export const PACK_COMPLETE_BY = new Date('2026-12-11T23:59:59+05:30');
export const PACK_COMPLETE_LABEL = 'Dec 11';

/** Short line shown under buy buttons while the pack is still filling up. */
export function packDeliveryNote(delivered: number, now = new Date()) {
  if (delivered >= PACK_TOTAL || now > PACK_COMPLETE_BY) return null;
  return `${delivered} today · ${PACK_TOTAL - delivered} more by ${PACK_COMPLETE_LABEL}`;
}

/** "20/week · 80/month" */
export const planRate = (p: { hooksPerWeek: number; hooksPerMonth: number }) =>
  `${p.hooksPerWeek}/week · ${p.hooksPerMonth}/month`;
