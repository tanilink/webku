import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5efe3',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://ansor.studio'),
  title: {
    default: 'Ansor.studio — Android, Web & Automation Bot Artisan',
    template: '%s — Ansor.studio',
  },
  description:
    'Digital Technology Studio dari Kediri, Jawa Timur: pengembangan aplikasi Android, platform web UMKM, PPOB, serta Bot WhatsApp & Telegram berbasis AI.',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='18' fill='%23162c24'/%3E%3Ccircle cx='32' cy='32' r='20' fill='%23e4a83b'/%3E%3Ctext x='32' y='40' text-anchor='middle' font-family='Georgia,serif' font-weight='700' font-size='26' fill='%23162c24'%3EA.%3C/text%3E%3C/svg%3E",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let htmlLang = 'id';
  try {
    const hdrs = await headers();
    if (hdrs.get('x-ansor-lang') === 'en') {
      htmlLang = 'en';
    }
  } catch {
    // Fallback during static generation (e.g. /_not-found)
  }

  return (
    <html lang={htmlLang} data-theme="light" suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          id="ansor-gfonts"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=optional"
          rel="stylesheet"
          media="print"
        />
        <noscript>
          {/* eslint-disable-next-line @next/next/no-page-custom-font */}
          <link
            href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=optional"
            rel="stylesheet"
          />
        </noscript>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('ansor-theme');document.documentElement.setAttribute('data-theme',s==='dark'?'dark':'light');var gf=document.getElementById('ansor-gfonts');if(gf){if(gf.sheet){gf.media='all';}else{gf.addEventListener('load',function(){gf.media='all';});}}}catch(e){}})();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
