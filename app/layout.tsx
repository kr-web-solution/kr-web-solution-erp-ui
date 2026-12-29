import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Providers } from '@/components/shared/Providers';
import { fetchSessionUser } from '@/lib/api/server';
import { Toaster } from 'sonner';
import './globals.css';

// Self-hosted fonts — avoids next/font/google Docker/CI flake when Google
// returns extensionless /l/font?kit= URLs (Next 15 crash: reading '1' of null).
const plusJakartaSans = localFont({
  src: [
    {
      path: './fonts/plus-jakarta-sans-latin.woff2',
      weight: '500 800',
      style: 'normal',
    },
  ],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const inter = localFont({
  src: [
    {
      path: './fonts/inter-latin.woff2',
      weight: '400 700',
      style: 'normal',
    },
  ],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KR Workspace — Internal ERP · CRM',
  description: 'Enterprise ERP and CRM for KR Web Solution, Salem HQ.',
  icons: {
    icon: '/brand/krws-mark.png',
    shortcut: '/brand/krws-mark.png',
    apple: '/brand/krws-mark.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#F6F7F9',
};

const themeInitScript = `
(function(){
  try {
    var stored = localStorage.getItem('kr_theme');
    var pref = (stored === 'light' || stored === 'dark' || stored === 'system') ? stored : 'system';
    var resolved = pref === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : pref;
    var root = document.documentElement;
    root.dataset.theme = resolved;
    root.classList.toggle('dark', resolved === 'dark');
    root.style.colorScheme = resolved;
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialUser = await fetchSessionUser();
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased font-sans bg-bg text-text selection:bg-brand-red-tint selection:text-brand-red-500">
        <Providers initialUser={initialUser}>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              className: 'border-border bg-surface text-text',
              style: {
                borderRadius: '12px',
                border: '1px solid var(--kr-border)',
                background: 'var(--kr-surface)',
                color: 'var(--kr-text)',
                boxShadow: 'var(--kr-shadow-card)',
                fontFamily: 'var(--font-sans)',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
