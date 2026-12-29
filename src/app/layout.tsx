import type { Metadata, Viewport } from 'next';
import { Anton, Inter, Raleway } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { site } from '@/content/site';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const raleway = Raleway({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

/** Heavy condensed face for the company name, as on the sign board. */
const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-wordmark',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://caddsoftware.in'),
  title: {
    default: `${site.shortName}, Agartala, Tripura | CAD Training Institute`,
    template: `%s | ${site.shortName}`,
  },
  description: site.whoWeAre,
  keywords: [
    'CADD Software',
    'CAD training Agartala',
    'AutoCAD course Tripura',
    'Revit training',
    'StaadPro',
    'ETABS',
    'SolidWorks',
    'CATIA',
    'Primavera',
    'civil CADD',
    'mechanical CADD',
  ],
  openGraph: {
    title: `${site.name} | ${site.tagline}`,
    description: site.whoWeAre,
    type: 'website',
    locale: 'en_IN',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#b0151b' },
    { media: '(prefers-color-scheme: dark)', color: '#141414' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${raleway.variable} ${anton.variable}`} suppressHydrationWarning>
      <body className="min-h-screen">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
