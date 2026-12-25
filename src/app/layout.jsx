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
  'Send me a photo, a doodle or a few words. My little cat printer prints it and I stick it up on my wall at home.';

export const viewport = { themeColor: '#f3e6d5' };

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Pawprint Club: print something on my wall',
    template: '%s | Pawprint Club'
  },
  description: DESCRIPTION,
  keywords: ['cat printer', 'print on my wall', 'send a print', 'internet wall', 'pawprint club'],
  authors: [{ name: OWNER.name, url: OWNER.portfolio }],
  creator: OWNER.name,
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Pawprint Club',
    title: 'Put something on my wall.',
    description: DESCRIPTION
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Put something on my wall.',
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
          href="https://fonts.googleapis.com/css2?family=SN+Pro:wght@400..900&family=Caveat:wght@700&family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@700&display=swap"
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
