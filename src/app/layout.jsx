import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ToastProvider } from '@/components/ToastProvider';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Pawprint Club — Tiny Cat Thermal Printing Club',
    template: '%s | Pawprint Club'
  },
  description:
    'Send a photo, tiny poem, quote, or doodle from anywhere in the world. It gets turned into a 2-bit thermal Polaroid print and pinned onto my physical wall.',
  keywords: [
    'thermal printer',
    'internet art project',
    'cat thermal printer',
    'polaroid wall',
    'indie web',
    'pawprint club'
  ],
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Pawprint Club',
    title: 'Pawprint Club — The internet is big. My wall isn’t.',
    description:
      'Send me a photo, a little poem, or a weird doodle. I’ll print it on my tiny cat thermal printer and put it on my wall.'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pawprint Club — Tiny Cat Thermal Printing Club',
    description:
      'Send me something from anywhere on earth. It gets printed on a tiny cat thermal printer and pinned to my wall.'
  },
  alternates: {
    canonical: '/'
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Same Google Fonts as the original index.html. Loaded by family name (not next/font)
            because the thermal canvas renderer draws with "JetBrains Mono" / "Caveat" by name. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ToastProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
