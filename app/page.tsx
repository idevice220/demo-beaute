import { getSiteData } from '@/lib/content'
import { Nuancier } from '@/components/site/Nuancier'
import { Entete } from '@/components/site/Entete'
import { Accueil } from '@/components/site/Accueil'
import { Regle } from '@/components/site/Regle'
import { Cadeau } from '@/components/site/Cadeau'
import { Fidelite } from '@/components/site/Fidelite'
import { Bandeau, Equipe, Lieu, Pied, Rituels, Venir } from '@/components/site/Sections'
import { Booking } from '@/components/Booking'
import { TenantBar } from '@/components/TenantBar'

// Tout le contenu vient de la base (espace propriétaire) : rendu à chaque requête.
export const dynamic = 'force-dynamic'

export default async function Home() {
  const d = await getSiteData()
  const soins = d.categories.flatMap((c) => c.soins)
  const pose = soins.find((s) => /semi-permanent|vernis/i.test(s.name)) ?? soins.find((s) => /manucure/i.test(s.name))
  return (
    <Nuancier teintes={d.site.teintes}>
      {d.personal ? <TenantBar /> : <Bandeau />}
      <Entete site={d.site} />
      <main>
        <Accueil site={d.site} poseId={pose && `s-${pose.id}`} />
        <Regle categories={d.categories} />
        <Rituels rituels={d.rituels} offer={d.site.offer} />
        <Equipe team={d.team} reviews={d.reviews} />
        <Lieu items={d.gallery} />
        <Cadeau amounts={d.site.giftAmounts} nom={d.site.name} />
        {d.site.fidelity.on && <Fidelite title={d.site.fidelity.title} text={d.site.fidelity.text} />}
        <Venir site={d.site} faq={d.faq} />
      </main>
      <Pied site={d.site} />
      <Booking categories={d.categories} rituels={d.rituels} team={d.team} site={d.site} taken={d.taken} />
    </Nuancier>
  )
}
