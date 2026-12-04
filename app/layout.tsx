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

const title = 'PicLore: viral reaction hooks for TikTok app marketing';
const description =
  'Silent reaction hooks remade from TikTok videos that already went viral. Put one before your app demo, add a trending sound, post.';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.picloreai.com'),
  title,
  description,
  icons: { icon: '/logo.png', apple: '/logo.png' },
  openGraph: { title, description, type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
  verification: { google: 'xQnRBkS7E_WPnRSys4-YqAsUNkE7U1P78_7SrsB7Fro' },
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
