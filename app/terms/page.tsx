import type { Metadata } from 'next';
import { LegalPage } from '@/components/store/LegalPage';

export const metadata: Metadata = { title: 'Terms of Service | ViralUGCHook' };

export default function TermsPage() {
  return (
    <LegalPage
      title='Terms of Service'
      updated='December 4, 2026'
      sections={[
        {
          heading: 'What ViralUGCHook is',
          body: (
            <p>
              ViralUGCHook sells a library of short, silent, AI-generated reaction video clips for use in social media
              marketing. By creating an account or buying, you agree to these terms.
            </p>
          ),
        },
        {
          heading: 'Your license',
          body: (
            <>
              <p>
                When you buy the lifetime pack or a monthly plan, you get a non-exclusive license to use the clips you
                can access in your own videos, ads and posts, for your own products, apps and accounts, including
                commercial use.
              </p>
              <p>
                You may not resell, share, re-upload as a stock library, or give away the clip files themselves,
                edited or not, or share your account to let others download them.
              </p>
            </>
          ),
        },
        {
          heading: 'AI-generated content',
          body: (
            <p>
              The clips are AI-generated and do not show real people. You are responsible for following the rules of
              the platforms you post on, including labelling AI-generated content where required, and for not
              presenting a clip as a real person’s genuine testimonial or endorsement.
            </p>
          ),
        },
        {
          heading: 'Payments and plans',
          body: (
            <>
              <p>
                Payments are processed by Dodo Payments, which acts as merchant of record. The lifetime pack is a
                one-time payment. Monthly plans renew every month until you cancel; after cancelling, you keep access until
                the end of the paid period.
              </p>
              <p>Lifetime pack prices rise as spots sell. A price you paid is never changed afterwards.</p>
            </>
          ),
        },
        {
          heading: 'No refunds',
          body: (
            <>
              <p>
                ViralUGCHook is a digital product. As soon as your payment goes through, you get instant access to every
                clip and can download them all. Because of that, all sales are final and we don’t offer refunds on the
                lifetime pack or on monthly plans, including partly used billing periods.
              </p>
              <p>
                By completing a purchase you ask for immediate access to the clips and agree that you lose any right to
                cancel or withdraw from the purchase once access is given.
              </p>
              <p>
                You can cancel a monthly plan at any time to stop future charges; you keep access until the end of the
                period you paid for. If you were charged twice by mistake, or can’t access what you paid for, email us
                and we’ll fix it. Nothing here limits rights you have under the law that can’t be waived.
              </p>
            </>
          ),
        },
        {
          heading: 'Availability',
          body: (
            <p>
              We aim to keep downloads available at all times but can’t guarantee uninterrupted access. We may remove a
              clip from the library, for example in response to a rights complaint. Download the clips you rely on.
            </p>
          ),
        },
        {
          heading: 'Liability',
          body: (
            <p>
              The service is provided as is. We don’t promise any particular number of views, followers or sales. To
              the extent the law allows, our total liability is limited to the amount you paid us in the last 12
              months.
            </p>
          ),
        },
        {
          heading: 'Changes',
          body: <p>We may update these terms. The date at the top shows the latest version.</p>,
        },
      ]}
    />
  );
}
