import type { Metadata } from 'next';
import { LegalPage } from '@/components/store/LegalPage';

export const metadata: Metadata = { title: 'Privacy Policy | ViralUGCHook' };

export default function PrivacyPage() {
  return (
    <LegalPage
      title='Privacy Policy'
      updated='December 4, 2026'
      sections={[
        {
          heading: 'What we collect',
          body: (
            <>
              <p>
                When you sign in with Google we receive your name, email address and profile picture. We store these
                to run your account.
              </p>
              <p>
                We keep a record of what you bought (lifetime pack or monthly plan) so we can unlock your downloads. We
                never see or store your card details.
              </p>
              <p>We collect anonymous page-view analytics to understand how the site is used.</p>
            </>
          ),
        },
        {
          heading: 'Who processes your data',
          body: (
            <ul className='list-disc space-y-2 pl-5'>
              <li>Google, for sign-in</li>
              <li>Dodo Payments, for checkout, billing and tax (as merchant of record)</li>
              <li>Vercel, for hosting and analytics</li>
              <li>Cloudflare, for storing and delivering the video files</li>
              <li>Our database host, for your account record</li>
            </ul>
          ),
        },
        {
          heading: 'What we don’t do',
          body: <p>We don’t sell your personal data, and we don’t send marketing emails without your consent.</p>,
        },
        {
          heading: 'Your choices',
          body: (
            <p>
              You can ask us to export or delete your account data at any time by emailing us. Deleting your account
              removes your access to downloads.
            </p>
          ),
        },
        {
          heading: 'Changes',
          body: <p>We may update this policy. The date at the top shows the latest version.</p>,
        },
      ]}
    />
  );
}
