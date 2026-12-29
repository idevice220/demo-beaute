/* eslint-disable @next/next/no-img-element */
import type { RituelT, TeamT } from '@/lib/content'
import type { Site } from '@/lib/settings'
import { BookButton } from '../BookButton'
import { Horaires } from './Horaires'
import { Lettre } from './Lettre'

const eur = (n: number) => `${n.toLocaleString('fr-FR')}\u00a0€`
const duree = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}`)

export function Rituels({ rituels, offer }: { rituels: RituelT[]; offer: Site['offer'] }) {
  if (!rituels.length) return null
  return (
    <section id="rituels" className="rituels">
      <div className="large">
        <h2>Quand une heure ne suffit pas.</h2>
        {offer.on && offer.text && <p className="offre">{offer.text}</p>}
        <ul>
          {rituels.map((r) => (
            <li key={r.id}>
              <div className="teint"><img src={r.image} alt="" loading="lazy" /></div>
              <h3>{r.name}</h3>
              <p className="sous">{r.sub}</p>
              <ul className="compris">{r.items.map((x) => <li key={x}>{x}</li>)}</ul>
              <p className="tarif">{eur(r.price)}{r.was ? <s><span className="sr-only">au lieu de </span>{eur(r.was)}</s> : null}<span>{duree(r.min)}</span></p>
              <BookButton soinId={`r-${r.id}`} className="btn">Réserver</BookButton>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

type Avis = { id: number; name: string; date: string; text: string; soin: string }

export function Equipe({ team, reviews }: { team: TeamT[]; reviews: Avis[] }) {
  return (
    <section id="equipe" className="equipe">
      <div className="large">
        {team.length > 0 && (
          <>
            <h2>Qui va prendre votre main&nbsp;?</h2>
            <ul className="gens">
              {team.map((t) => (
                <li key={t.id}>
                  <div className="teint ongle"><img src={t.image} alt={`Portrait de ${t.name}`} loading="lazy" /></div>
                  <h3>{t.name}</h3>
                  <p>{t.role}, {t.years} ans de métier. {t.spec}.</p>
                  <BookButton staff={t.name} className="btn">Réserver avec {t.name}</BookButton>
                </li>
              ))}
            </ul>
          </>
        )}
        {reviews.length > 0 && (
          <div className="avis">
            <h2 className="petit">Elles en parlent</h2>
            <p className="mention">Avis d’exemple&nbsp;: l’institut est fictif.</p>
            <div>
              {reviews.map((r) => (
                <figure key={r.id}>
                  <blockquote>{r.text}</blockquote>
                  <figcaption>{r.name}, {r.soin.charAt(0).toLowerCase() + r.soin.slice(1)}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function Lieu({ items }: { items: { id: number; src: string; alt: string; tall: boolean }[] }) {
  if (!items.length) return null
  return (
    <section className="lieu" aria-label="L’institut en photos" tabIndex={0}>
      <ul>
        {items.map((g) => (
          <li key={g.id} className={g.tall ? 'haut' : ''}>
            <figure><div className="teint"><img src={g.src} alt={g.alt} loading="lazy" /></div><figcaption>{g.alt}</figcaption></figure>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Venir({ site, faq }: { site: Site; faq: { id: number; q: string; a: string }[] }) {
  const [rue, ...reste] = site.address.split(',')
  return (
    <section id="venir" className="venir">
      <div className="large">
        <h2>{rue}{reste.length > 0 && <>,<br />{reste.join(',').trim()}</>}</h2>
        <div className="acces">
          <p>{site.access.train}.</p>
          <p>{site.access.parking}.</p>
          <p className="actes">
            <a className="btn plein" href={site.maps} target="_blank" rel="noopener noreferrer">Itinéraire</a>
            <a className="btn" href={site.tel}>{site.phone}</a>
          </p>
        </div>
        <Horaires config={site.hoursConfig} hours={site.hours} />
        {faq.length > 0 && (
          <div className="faq">
            {faq.map((f) => (
              <details key={f.id}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function Pied({ site }: { site: Site }) {
  return (
    <footer className="pied">
      <div className="large">
        <p className="marque">{site.name}</p>
        <Lettre title={site.newsletterTitle} />
        <p>{site.footerText}<br /><a href={site.tel}>{site.phone}</a>, <a href={`mailto:${site.email}`}>{site.email}</a>{site.instagram && site.instagram !== '#' ? <>, <a href={site.instagram} target="_blank" rel="noopener noreferrer">{site.instagramHandle}</a></> : null}</p>
        <p className="demo">Institut, équipe, avis et coordonnées fictifs. Photos d’illustration&nbsp;: Unsplash. Ce site est une démonstration de <a href="https://nex-web.fr">NEX-WEB</a>, création de sites pour commerces. <a href="/admin">Entrer dans l’espace propriétaire</a></p>
      </div>
    </footer>
  )
}

/** Une ligne en haut de page : on sait tout de suite que c'est une démonstration, et où essayer l'envers du décor. */
export function Bandeau() {
  return (
    <p className="bandeau"><span>Institut fictif, site de démonstration <a href="https://nex-web.fr">NEX-WEB</a></span><a href="/admin">Voir l’espace propriétaire</a></p>
  )
}
