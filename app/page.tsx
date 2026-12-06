import Link from 'next/link';
import prisma from '@/lib/prisma';
import { getLifetimeTierState } from '@/lib/store';
import {
  EARLY_PRICING_ENDS,
  LIFETIME_TIERS,
  SUBSCRIPTION_PLANS,
  PACK_COMPLETE_LABEL,
  PACK_TOTAL,
  formatUsd,
  getTierState,
  packDeliveryNote,
  isEarlyPricing,
  planRate,
} from '@/lib/pricing';
import { CheckoutButton } from '@/components/store/CheckoutButton';
import { NotificationBubble } from '@/components/store/NotificationBubble';
import { AutoClip, ClipMarquee, type Clip } from '@/components/store/ClipGrid';
import { Countdown } from '@/components/store/Countdown';
import { Logo } from '@/components/store/Logo';

export const revalidate = 60;

// Real inbox notifications from posting these hooks (see /public/proof).
const NOTIFICATIONS = [
  { comments: 21, likes: 125, followers: 10 },
  { comments: 8, likes: 113, followers: 6 },
  { likes: 67, followers: 7 },
  { comments: 6, likes: 165, followers: 1 },
  { comments: 20, likes: 234, followers: 2 },
  { comments: 10, likes: 124, followers: 3 },
];

async function getData() {
  try {
    const [videos, tierState] = await Promise.all([
      prisma.video.findMany({
        where: { access: 'LIFETIME' },
        orderBy: { sortOrder: 'asc' },
      }),
      getLifetimeTierState(),
    ]);
    return { videos, tierState };
  } catch (e) {
    console.error('Landing data failed', e);
    return { videos: [], tierState: getTierState(0) };
  }
}

export default async function Home() {
  const { videos, tierState } = await getData();
  const clips: Clip[] = videos.map((v) => ({
    slug: v.slug,
    title: v.title,
    src: v.previewUrl,
    poster: v.posterUrl,
    duration: v.duration,
  }));
  const delivered = clips.length;
  const count = PACK_TOTAL;
  const note = packDeliveryNote(delivered);
  const heroClips = clips.slice(0, 3);
  const { tier, seatsLeftInTier, nextTier } = tierState;
  const early = isEarlyPricing();

  return (
    <div className='min-h-screen bg-mist text-ink'>
      {/* Nav */}
      <header className='sticky top-0 z-40 bg-mist/85 backdrop-blur-md'>
        <nav className='mx-auto flex h-16 max-w-6xl items-center justify-between px-5'>
          <Logo />
          <div className='hidden items-center gap-8 text-[15px] font-medium text-slate md:flex'>
            <a href='#clips' className='hover:text-ink'>
              Clips
            </a>
            <a href='#proof' className='hover:text-ink'>
              Results
            </a>
            <a href='#pricing' className='hover:text-ink'>
              Pricing
            </a>
            <a href='#faq' className='hover:text-ink'>
              FAQ
            </a>
          </div>
          <div className='flex items-center gap-4'>
            <Link
              href='/login'
              className='text-[15px] font-medium text-slate hover:text-ink'
            >
              Sign in
            </Link>
            <a
              href='#pricing'
              className='hidden h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-black hover:bg-white/85 sm:inline-flex'
            >
              Get the clips
            </a>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section
        className='relative'
        style={{ background: 'radial-gradient(55% 40% at 50% 78%, rgba(254,44,85,0.2), transparent 70%)' }}
      >
        <div className='mx-auto flex max-w-6xl flex-col items-center px-5 pt-12 text-center md:pt-14'>
          <h1 className='font-display text-[44px] font-extrabold leading-[1.02] tracking-[-0.03em] md:text-[60px] lg:text-[72px]'>
            Your app is fine.{' '}
            <br className='hidden md:block' />
            Your first two seconds aren&apos;t.
          </h1>
          <p className='mt-5 max-w-[38rem] text-lg leading-relaxed text-slate'>
            {count} silent reaction clips, made with AI from reactions that
            took off on TikTok{note ? `: ${delivered} ready today, the rest by ${PACK_COMPLETE_LABEL}` : ''}. Put one in front of your app demo, add a
            trending sound, and post.
          </p>
          <div className='mt-7 flex flex-col items-center gap-4 sm:flex-row sm:items-start'>
            <CheckoutButton plan='lifetime' note={note}>
              Get {count} clips for {formatUsd(tier.price)}
            </CheckoutButton>
            <a
              href='#clips'
              className='text-[15px] font-semibold text-ink underline decoration-white/30 underline-offset-4 hover:decoration-white sm:inline-flex sm:h-13 sm:items-center'
            >
              Watch the previews
            </a>
          </div>
          <SeatLine
            seatsLeft={seatsLeftInTier}
            tierSeats={tier.seats}
            nextPrice={nextTier?.price}
          />
        </div>

        <HeroFeed clips={heroClips} />
      </section>

      {/* The format */}
      <section>
        <div className='mx-auto max-w-6xl px-5 py-20'>
          <h2 className='max-w-2xl font-display text-[34px] font-bold leading-tight tracking-[-0.02em] md:text-[42px]'>
            The hook-and-demo format app marketers use on TikTok
          </h2>
          <p className='mt-4 max-w-2xl text-lg leading-relaxed text-slate'>
            A real-looking reaction grabs attention. Your app explains why. It
            takes about ten minutes per post, and you never have to film
            yourself.
          </p>
          <ol className='mt-12 grid gap-10 md:grid-cols-3'>
            {[
              [
                'Open with a reaction',
                'Pick a 3–9 second clip: shock, joy, disbelief. It does the work of stopping the scroll.',
              ],
              [
                'Cut to your app',
                'Show the screen that caused the reaction. A screen recording is enough.',
              ],
              [
                'Add text and a trending sound',
                'One line of on-screen text, a sound from TikTok’s trending list, then post. Repeat daily.',
              ],
            ].map(([title, body], i) => (
              <li key={title} className='flex gap-4'>
                <span className='font-display text-[40px] font-extrabold leading-none text-alert tabular-nums'>
                  {i + 1}
                </span>
                <div>
                  <h3 className='font-display text-xl font-bold'>{title}</h3>
                  <p className='mt-2 leading-relaxed text-slate'>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Proof */}
      <section id='proof' className='bg-paper text-white'>
        <div className='mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 md:grid-cols-[0.8fr_1fr]'>
          <div className='mx-auto w-full max-w-[300px] overflow-hidden rounded-[2.2rem] border-[6px] border-white/10 bg-black'>
            <video
              src='/proof/results.mp4'
              poster='/proof/results-poster.jpg'
              muted
              loop
              autoPlay
              playsInline
              aria-label='Screen recording of TikTok analytics for one week of posting these hooks'
              className='aspect-[1180/2556] w-full'
            />
          </div>
          <div>
            <h2 className='font-display text-[34px] font-bold leading-tight tracking-[-0.02em] md:text-[44px]'>
              I posted these hooks on a fresh account. Twenty days in, this was
              one week.
            </h2>
            <dl className='mt-10 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-white/15 pt-8'>
              {[
                ['95K', 'post views in 7 days'],
                ['81K', 'unique viewers'],
                ['98.5%', 'of viewers in the US'],
                ['164', 'shares'],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className='sr-only'>{label}</dt>
                  <dd className='font-display text-[44px] font-extrabold leading-none tracking-tight tabular-nums'>
                    {n}
                  </dd>
                  <dd className='mt-2 text-[15px] text-white/65'>{label}</dd>
                </div>
              ))}
            </dl>
            <p className='mt-8 text-[15px] leading-relaxed text-white/65'>
              Numbers from TikTok analytics, May 18–24. The US audience matters:
              it&apos;s where app installs pay the most.
            </p>
          </div>
        </div>
        <div className='mx-auto max-w-6xl px-5 pb-24'>
          <p className='mb-6 text-[15px] font-medium text-white/65'>
            What my inbox looked like that week
          </p>
          <div className='flex flex-wrap gap-x-4 gap-y-6'>
            {NOTIFICATIONS.map((n, i) => (
              <NotificationBubble key={i} {...n} />
            ))}
          </div>
        </div>
      </section>

      {/* Library */}
      <section id='clips' className='py-24'>
        <div className='mx-auto flex max-w-6xl flex-col justify-between gap-6 px-5 md:flex-row md:items-end'>
          <div>
            <h2 className='font-display text-[34px] font-bold leading-tight tracking-[-0.02em] md:text-[42px]'>
              {note ? `The first ${delivered} clips` : 'Every clip in the pack'}
            </h2>
            <p className='mt-3 max-w-xl text-lg leading-relaxed text-slate'>
              {note && `${count - delivered} more join the pack by ${PACK_COMPLETE_LABEL}, at no extra cost. `}
              Watermarked here, clean in your dashboard. Each download is a
              full-resolution vertical MP4 with the audio stripped, ready for
              whatever sound is trending.
            </p>
          </div>
          <CheckoutButton plan='lifetime' variant='dark' note={note}>
            Unlock all {count} for {formatUsd(tier.price)}
          </CheckoutButton>
        </div>
        <div className='mt-12'>
          {clips.length > 0 ? (
            <ClipMarquee clips={clips} />
          ) : (
            <p className='mx-auto max-w-6xl rounded-xl border border-dashed border-line p-10 text-center text-slate'>
              Previews are uploading. Check back in a few minutes.
            </p>
          )}
        </div>
      </section>

      {/* Pricing */}
      <section id='pricing' className='bg-paper'>
        <div className='mx-auto max-w-6xl px-5 py-24'>
          <h2 className='max-w-2xl font-display text-[34px] font-bold leading-tight tracking-[-0.02em] md:text-[42px]'>
            Early buyers get the lowest price
          </h2>
          <p className='mt-4 max-w-2xl text-lg leading-relaxed text-slate'>
            The price goes up as spots sell, and it never goes back down.
            Whoever buys early pays the least.
          </p>

          <ol className='mt-12 grid items-stretch gap-5 md:grid-cols-3'>
            {LIFETIME_TIERS.map((t, i) => {
              const status = i < tierState.tierIndex ? 'sold' : i === tierState.tierIndex ? 'live' : 'next';
              const startsAfter = LIFETIME_TIERS.slice(0, i).reduce((n, x) => n + (x.seats ?? 0), 0);
              const prev = LIFETIME_TIERS[i - 1];
              const live = status === 'live';
              return (
                <li
                  key={t.id}
                  aria-current={live ? 'true' : undefined}
                  className={
                    live
                      ? 'relative flex flex-col rounded-2xl bg-white p-7 text-black shadow-[0_30px_80px_-30px_rgba(254,44,85,0.45)]'
                      : 'relative flex flex-col rounded-2xl border border-line p-7 opacity-45'
                  }
                >
                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-[15px] font-semibold'>{tierLabel(i, t.seats)}</span>
                    {live && (
                      <span className='rounded-full bg-alert px-3 py-1 text-xs font-semibold text-white'>Current price</span>
                    )}
                    {status === 'sold' && <span className='text-xs font-semibold'>Sold out</span>}
                  </div>

                  <p
                    className={`mt-5 font-display text-[52px] font-extrabold leading-none tracking-tight ${
                      status === 'sold' ? 'line-through' : ''
                    }`}
                  >
                    {formatUsd(t.price)}
                  </p>

                  {live && t.seats !== null && seatsLeftInTier !== null ? (
                    <div className='mt-5'>
                      <div className='h-2 overflow-hidden rounded-full bg-black/10'>
                        <div
                          className='h-full rounded-full bg-alert'
                          style={{ width: `${((t.seats - seatsLeftInTier) / t.seats) * 100}%` }}
                        />
                      </div>
                      <p className='mt-2 text-sm text-black/60'>
                        {seatsLeftInTier} of {t.seats} spots left at this price
                      </p>
                    </div>
                  ) : live ? (
                    <p className='mt-5 text-sm text-black/60'>Final price</p>
                  ) : (
                    <p className='mt-5 text-sm'>
                      {status === 'sold'
                        ? 'Sold out'
                        : `Goes up ${formatUsd(Number((t.price - (prev?.price ?? 0)).toFixed(2)))} after ${startsAfter} sales`}
                    </p>
                  )}

                  <ul className={`mt-7 space-y-3 text-[15px] ${live ? 'text-black/80' : ''}`}>
                    {[
                      `All ${count} reaction hooks, clean and watermark-free`,
                      'Full-quality vertical MP4, no sound',
                      'Use on all your own apps and accounts',
                      'Download any time, no subscription',
                    ].map((f) => (
                      <li key={f} className='flex gap-3'>
                        <Check /> {f}
                      </li>
                    ))}
                  </ul>

                  {live ? (
                    <>
                      <CheckoutButton plan='lifetime' className='mt-auto pt-8 [&_p]:text-black/60' note={note}>
                        Get {count} clips for {formatUsd(t.price)}
                      </CheckoutButton>
                      <p className='mt-3 text-center text-xs text-black/55'>
                        Instant access to every clip. All sales are final, no refunds.
                      </p>
                    </>
                  ) : (
                    <p className='mt-auto pt-8 text-center text-sm font-medium'>
                      {status === 'sold' ? 'This price is gone' : 'Not available yet'}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>

          {/* Monthly plans */}
          <div className='mt-24'>
            <div className='flex flex-col justify-between gap-4 md:flex-row md:items-end'>
              <div>
                <h3 className='font-display text-[28px] font-bold tracking-[-0.02em] md:text-[34px]'>
                  Want fresh hooks every month?
                </h3>
                <p className='mt-3 max-w-xl text-lg leading-relaxed text-slate'>
                  Trends burn out fast. With a monthly plan, I remake the newest
                  viral reactions and add them to your library every week. Monthly
                  plans also include the full lifetime pack.
                </p>
              </div>
              {early && (
                <p className='inline-flex self-start rounded-full bg-alert/15 px-4 py-2 text-sm font-semibold text-alert md:self-auto'>
                  <Countdown until={EARLY_PRICING_ENDS.toISOString()} />
                </p>
              )}
            </div>

            <div className='mt-10 grid gap-6 md:grid-cols-2'>
              {(['PRO', 'ULTRA'] as const).map((key) => {
                const p = SUBSCRIPTION_PLANS[key];
                return (
                  <div
                    key={key}
                    className='flex flex-col rounded-2xl border border-line bg-black p-8'
                  >
                    <h4 className='font-display text-xl font-bold'>
                      {p.hooksPerMonth} new hooks a month
                    </h4>
                    <p className='mt-1 text-sm text-slate'>{planRate(p)}</p>
                    <p className='mt-5 flex items-baseline gap-3'>
                      <span className='font-display text-5xl font-extrabold tracking-tight'>
                        ${p.price}
                      </span>
                      {early && (
                        <span className='text-xl text-slate line-through'>
                          ${p.regularPrice}
                        </span>
                      )}
                      <span className='text-slate'>/ month</span>
                    </p>
                    <ul className='mt-7 space-y-3 text-[15px]'>
                      {[
                        `${p.hooksPerMonth} new trending hooks a month (${p.hooksPerWeek} every week)`,
                        `All ${count} clips from the lifetime pack`,
                        'Clean, watermark-free downloads',
                        'Cancel any time from your account',
                      ].map((f) => (
                        <li key={f} className='flex gap-3'>
                          <Check /> {f}
                        </li>
                      ))}
                    </ul>
                    <CheckoutButton
                      plan={key === 'PRO' ? 'pro' : 'ultra'}
                      variant={key === 'ULTRA' ? 'dark' : 'outline'}
                      className='mt-auto pt-8'
                    >
                      Get {p.hooksPerMonth}/month for ${p.price}
                    </CheckoutButton>
                    <p className='mt-3 text-center text-sm text-slate'>Cancel any time. No refunds on billed periods.</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id='faq' className='mx-auto max-w-3xl px-5 py-24'>
        <h2 className='font-display text-[34px] font-bold tracking-[-0.02em] md:text-[42px]'>
          Questions
        </h2>
        <div className='mt-10 divide-y divide-line border-y border-line'>
          {FAQ.map(([q, a]) => (
            <details key={q} className='group py-5'>
              <summary className='flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg font-semibold'>
                {q}
                <span
                  aria-hidden
                  className='text-2xl text-slate transition-transform group-open:rotate-45'
                >
                  +
                </span>
              </summary>
              <p className='mt-3 leading-relaxed text-slate'>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing */}
      <section className='px-5 pb-24'>
        <div className='mx-auto flex max-w-6xl flex-col items-start gap-8 rounded-3xl bg-alert px-8 py-14 text-white md:flex-row md:items-center md:justify-between md:px-14'>
          <h2 className='max-w-xl font-display text-[34px] font-extrabold leading-tight tracking-[-0.02em] md:text-[44px]'>
            Stop the scroll before your demo starts.
          </h2>
          <div className='[&_p]:text-white/80'>
            <CheckoutButton plan='lifetime' variant='dark' note={note}>
              Get {count} clips for {formatUsd(tier.price)}
            </CheckoutButton>
          </div>
        </div>
      </section>

      <footer>
        <div className='mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-slate sm:flex-row sm:items-center sm:justify-between'>
          <p>© {new Date().getFullYear()} ViralUGCHook</p>
          <div className='flex gap-6'>
            <Link href='/privacy' className='hover:text-ink'>
              Privacy
            </Link>
            <Link href='/terms' className='hover:text-ink'>
              Terms
            </Link>
            <Link href='/login' className='hover:text-ink'>
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function start(i: number) {
  return LIFETIME_TIERS.slice(0, i).reduce((n, t) => n + (t.seats ?? 0), 0) + 1;
}

function tierLabel(i: number, seats: number | null) {
  if (seats === null) return 'Standard price';
  return i === 0 ? `Spots 1–${seats}` : `Spots ${start(i)}–${start(i) + seats - 1}`;
}

function SeatLine({
  seatsLeft,
  tierSeats,
  nextPrice,
}: {
  seatsLeft: number | null;
  tierSeats: number | null;
  nextPrice?: number;
}) {
  if (seatsLeft === null || tierSeats === null) return null;
  return (
    <p className='mt-5 flex items-center justify-center gap-2 text-[15px] text-slate'>
      <span aria-hidden className='h-2 w-2 rounded-full bg-alert' />
      {seatsLeft} of {tierSeats} spots left at this price
      {nextPrice ? `, then ${formatUsd(nextPrice)}` : ''}
    </p>
  );
}

function HeroFeed({ clips }: { clips: Clip[] }) {
  const frames = [
    { rotate: '-5deg', offset: 'mt-8 md:mt-10', bubble: NOTIFICATIONS[1], delay: 350 },
    { rotate: '0deg', offset: 'mt-0', bubble: NOTIFICATIONS[0], delay: 650 },
    { rotate: '5deg', offset: 'mt-8 md:mt-10', bubble: NOTIFICATIONS[3], delay: 950 },
  ];
    return (
    <div
      className='relative mx-auto mt-14 max-w-4xl px-5 pb-20 md:mt-16 md:pb-24'
      aria-label='Example reaction hooks'
    >
      <div className='relative flex justify-center gap-3 md:gap-6'>
        {frames.map((f, i) => (
          <div
            key={i}
            className={`relative z-10 w-[30%] max-w-[min(220px,24vh)] self-start ${f.offset}`}
            style={{ transform: `rotate(${f.rotate})` }}
          >
            <div className='absolute bottom-full left-1/2 mb-1 -translate-x-1/2 scale-[0.6] sm:mb-2 sm:scale-75 md:scale-90'>
              <NotificationBubble
                {...f.bubble}
                className='bubble-in whitespace-nowrap text-sm'
                style={{ animationDelay: `${f.delay}ms` }}
              />
            </div>
            <div className='aspect-[9/16] overflow-hidden rounded-[1.4rem] border border-white/15 bg-white/5 shadow-[0_30px_80px_-30px_rgba(254,44,85,0.35)]'>
              {clips[i] && <AutoClip clip={clips[i]} eager />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Check() {
  return (
    <svg
      aria-hidden
      className='mt-1 h-4 w-4 shrink-0 text-alert'
      viewBox='0 0 16 16'
      fill='none'
      stroke='currentColor'
      strokeWidth='2.4'
    >
      <path
        d='M3 8.5 6.5 12 13 4.5'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}

const FAQ: [string, string][] = [
  [
    'What exactly do I get?',
    'Short vertical reaction clips (about 3–10 seconds each) that you put at the start of your TikTok or Reels posts, right before you show your app. After paying you download the clean, full-quality MP4s from your dashboard.',
  ],
  [
    `When do I get all ${PACK_TOTAL}?`,
    `Half the pack is ready to download the moment you pay. The rest is added to your dashboard by ${PACK_COMPLETE_LABEL}, automatically and at no extra cost.`,
  ],
  [
    'Are these real people?',
    'No. Each clip is made with AI, based on a reaction from a popular TikTok post. TikTok asks creators to label realistic AI-generated content, so turn on the AI-generated label when you post.',
  ],
  [
    'Why is there no sound?',
    'On purpose. You add a trending sound inside TikTok, which helps reach and avoids music rights problems in the file itself.',
  ],
  [
    'Can I use them for more than one app?',
    'Yes, use them in as many of your own posts, apps and accounts as you like. You can’t resell or share the clip files themselves.',
  ],
  [
    'Does the lifetime price really go up?',
    `Yes. The first ${LIFETIME_TIERS[0].seats} buyers pay ${formatUsd(
      LIFETIME_TIERS[0].price
    )}, the next ${LIFETIME_TIERS[1].seats} pay ${formatUsd(
      LIFETIME_TIERS[1].price
    )}, and everyone after pays ${formatUsd(
      LIFETIME_TIERS[2].price
    )}. The spot counter on this page is live.`,
  ],
  [
    'Can I get a refund?',
    'No. It’s a digital product: the moment you pay, every clip is unlocked and ready to download, so all sales are final. Monthly plans can be cancelled any time to stop the next charge, but the current period isn’t refunded. If something went wrong with a payment, like a double charge, email us and we’ll sort it out.',
  ],
  [
    'How do the monthly plans work?',
    'You pay monthly: $10 for 80 new hooks a month (20 a week) or $20 for 400 a month (100 a week). New hooks remade from currently trending reactions land in your library every week, and you also get every clip in the lifetime pack. Cancel from your account and you keep access until the end of the billing month.',
  ],
];
