import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans, Literata } from 'next/font/google'
import { AppProvider } from '@/context/AppContext'
import { DocumentTitle } from '@/components/DocumentTitle'
import { Header } from '@/components/Header'
import { OverlayScrollbar } from '@/components/OverlayScrollbar'
import './globals.css'

export const dynamic = 'force-static'

const sans = IBM_Plex_Sans({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

const display = Literata({
  subsets: ['latin', 'cyrillic'],
  weight: ['600', '700'],
  variable: '--font-display-face',
  display: 'swap',
})

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
  'https://wintools.vercel.app'

const SITE_DESCRIPTION =
  'Генератор файла ответов autounattend.xml для автоматической установки Windows 11.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'WinTools',
    template: 'WinTools - %s',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'WinTools',
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    alternateLocale: 'en_US',
    url: '/',
    siteName: 'WinTools',
    title: 'WinTools — Генератор autounattend.xml для Windows 11',
    description: SITE_DESCRIPTION,
    images: [
      {
        url: '/icons/icon-512.png',
        width: 512,
        height: 512,
        alt: 'WinTools',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'WinTools — Генератор autounattend.xml для Windows 11',
    description: SITE_DESCRIPTION,
    images: ['/icons/icon-512.png'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'WinTools',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icon.png', sizes: '192x192', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f6fa' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1218' },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ru"
      data-theme="dark"
      className={`${sans.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if('scrollRestoration'in history)history.scrollRestoration='manual';var th=localStorage.getItem('wintool-theme');if(th!=='dark'&&th!=='light'){th='dark'}document.documentElement.dataset.theme=th;var m=document.cookie.match(/(?:^|; )wintool-lang=(ru|en)/);if(m)document.documentElement.lang=m[1];var coarse=window.matchMedia&&window.matchMedia('(pointer: coarse)').matches;var touch=('ontouchstart'in window)||navigator.maxTouchPoints>0;if(coarse||touch){document.documentElement.dataset.touch='1'}var mark=function(){document.documentElement.dataset.touch='1'};window.addEventListener('touchstart',mark,{once:true,passive:true});window.addEventListener('pointerdown',function(e){if(e.pointerType==='touch'||e.pointerType==='pen')mark()},{once:true,passive:true})}catch(e){document.documentElement.dataset.theme='dark'}})()`,
          }}
        />
      </head>
      <body>
        <AppProvider>
          <DocumentTitle />
          <OverlayScrollbar />
          <div className="app-shell">
            <Header />
            <main>{children}</main>
          </div>
        </AppProvider>
      </body>
    </html>
  )
}
