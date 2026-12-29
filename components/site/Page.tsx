'use client'

import type { getSiteData } from '@/lib/content'
import { Nuancier } from './Nuancier'
import { Entete } from './Entete'
import { Accueil } from './Accueil'
import { Regle } from './Regle'
import { Cadeau } from './Cadeau'
import { Fidelite } from './Fidelite'
import { Bandeau, Equipe, Lieu, Pied, Rituels, Venir } from './Sections'
import { Booking } from '../Booking'
import { TenantBar } from '../TenantBar'

type Donnees = Omit<Awaited<ReturnType<typeof getSiteData>>, 'tenant'>

// Toute la page est rendue par ce composant client, à partir de données reçues d'un bloc.
// Avec Next 15.5, une section rendue par le serveur peut arriver après son conteneur (<div>, <main>) :
// React croit alors que la page ne correspond pas (erreur 418) et la redessine entièrement.
export function Page(d: Donnees) {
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
