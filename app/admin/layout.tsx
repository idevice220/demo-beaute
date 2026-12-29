import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Espace propriétaire — L’Écrin (démo)',
  robots: { index: false, follow: false },
}

/** Couleurs de l'espace propriétaire : Grenadine, la première teinte du nuancier, sur encre. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin min-h-screen" style={{ ['--a' as string]: '#D7263D', ['--a-hover' as string]: '#B01C31', ['--a-ink' as string]: '#FFFFFF', ['--a-deep' as string]: '#B01C31', ['--dark' as string]: '#1D1A1E' }}>
      {children}
    </div>
  )
}
