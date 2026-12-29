import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Toaster } from 'react-hot-toast'
import './globals.css'

// police dans le dépôt : la compilation ne dépend pas de Google Fonts
const ysabeau = localFont({ src: './fonts/ysabeau.woff2', weight: '1 1000', variable: '--font-sans', display: 'swap' })

export const metadata: Metadata = {
  title: 'L’Écrin — Institut de beauté à Paris 11e · Réservation en ligne',
  description:
    'Essayez une teinte de vernis sur la main, le site entier la prend. Soins, rituels, réservation en ligne et cartes cadeaux près d’Oberkampf. Site de démonstration NEX-WEB.',
  metadataBase: new URL('https://demo-beaute.nex-web.fr'),
  openGraph: {
    title: 'L’Écrin — Institut de beauté à Paris 11e',
    description: 'Essayez une teinte de vernis sur la main, le site entier la prend. Site de démonstration NEX-WEB.',
    type: 'website',
    locale: 'fr_FR',
    url: 'https://demo-beaute.nex-web.fr',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: false, follow: false }, // démo : pas d'indexation
}

export const viewport: Viewport = { themeColor: '#fba9a8' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={ysabeau.variable}>
      <body className="font-sans antialiased">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: { background: '#1d1a1e', color: '#fff', borderRadius: 14, fontSize: 16, maxWidth: 440 },
            success: { iconTheme: { primary: '#D7263D', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  )
}
