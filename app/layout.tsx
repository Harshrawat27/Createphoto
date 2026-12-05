import type { Metadata } from 'next';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';

const display = Bricolage_Grotesque({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
});

const body = Figtree({
  variable: '--font-body',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const title = 'ViralUGCHook: viral reaction hooks for TikTok app marketing';
const description =
  'Free silent reaction hooks remade from TikTok videos that already went viral. Put one before your app demo, add a trending sound, post.';

export const metadata: Metadata = {
  metadataBase: new URL('https://viralugchook.com'),
  title,
  description,
  applicationName: 'ViralUGCHook',
  openGraph: { title, description, type: 'website', siteName: 'ViralUGCHook', url: 'https://viralugchook.com' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang='en'>
      <body className={`${display.variable} ${body.variable} antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
