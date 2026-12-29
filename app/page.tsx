import { getSiteData } from '@/lib/content'
import { Page } from '@/components/site/Page'

// Tout le contenu vient de la base (espace propriétaire) : rendu à chaque requête.
export const dynamic = 'force-dynamic'

export default async function Home() {
  const { tenant: _copie, ...d } = await getSiteData()
  return <Page {...d} />
}
