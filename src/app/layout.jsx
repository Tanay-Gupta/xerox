import '@/styles/base.css';
import '@/styles/home.css';
import '@/styles/wall.css';
import '@/styles/studio.css';
import '@/styles/about.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LookAround from '@/components/LookAround';
import { ToastProvider } from '@/components/ToastProvider';
import { OWNER, SITE_URL as siteUrl } from '@/lib/site';

const DESCRIPTION =
  'Send me a photo, a doodle or a few words. A tiny cat printer on my desk prints it, and I tape it up on my wall at home.';

export const viewport = { themeColor: '#C9F04B' };

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Pawprint Club: print something on my wall',
    template: '%s | Pawprint Club'
  },
  description: DESCRIPTION,
  keywords: ['thermal printer', 'cat printer', 'internet art project', 'print on my wall', 'indie web', 'pawprint club'],
  authors: [{ name: OWNER.name, url: OWNER.portfolio }],
  creator: OWNER.name,
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Pawprint Club',
    title: 'The internet is big. My wall isn’t.',
    description: DESCRIPTION
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The internet is big. My wall isn’t.',
    description: DESCRIPTION
  },
  alternates: { canonical: '/' }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        {/* Loaded by family name, not through next/font, because the studio draws prints on a
            canvas with "JetBrains Mono", "Caveat" and "Space Grotesk" by name. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Caveat:wght@700&family=JetBrains+Mono:wght@500;700&family=Onest:wght@400..800&family=Space+Grotesk:wght@700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ToastProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </ToastProvider>
        <LookAround />
      </body>
    </html>
  );
}
