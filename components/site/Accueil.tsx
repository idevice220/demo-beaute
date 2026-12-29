'use client'

import { Fragment, useEffect, useRef, type CSSProperties } from 'react'
import type { Site } from '@/lib/settings'
import { openBooking } from '../BookButton'
import { Capsules, useTeinte } from './Nuancier'

/** Position de chaque ongle dans la photo (en % de l'image) et sens du coup de pinceau. */
const ONGLES = [
  { k: 'auri', b: [25.233, 60.062, 11.597, 16.084], sens: 'bas' },
  { k: 'annu', b: [34.382, 33.644, 10.315, 20.591], sens: 'bas' },
  { k: 'maj', b: [46.212, 21.756, 9.441, 20.28], sens: 'bas' },
  { k: 'index', b: [58.217, 31.624, 10.198, 14.375], sens: 'bas' },
  { k: 'pouce', b: [64.452, 61.15, 14.744, 11.5], sens: 'gauche' },
] as const

function Main() {
  const { teinte, avant } = useTeinte()
  return (
    <div className="main" role="img" aria-label={`Une main aux ongles vernis en ${teinte.nom} sort d’un bain de couleur`}>
      <span className="ombre" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/main/peau.webp" alt="" width={1716} height={1287} fetchPriority="high" />
      {ONGLES.map((o, i) => (
        <span key={o.k} className="peint" style={{ left: `${o.b[0]}%`, top: `${o.b[1]}%`, width: `${o.b[2]}%`, height: `${o.b[3]}%`, '--m': `url(/images/main/ongle-${o.k}.webp)` } as CSSProperties}>
          <i style={{ background: avant.v }} />
          <i key={teinte.nom} className={`passe ${o.sens}`} style={{ background: teinte.v, animationDelay: `${i * 110}ms` }} />
        </span>
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/main/relief.webp" alt="" width={1716} height={1287} />
    </div>
  )
}

export function Accueil({ site, poseId }: { site: Site; poseId?: string }) {
  const { teintes, teinte, choisie, choisir } = useTeinte()
  const ref = useRef<HTMLElement>(null)

  // Trois changements de teinte à l'ouverture, pour montrer que la main se laisse peindre. Le premier geste arrête tout.
  const reste = useRef(3)
  useEffect(() => {
    if (choisie || reste.current <= 0 || teintes.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => {
      if (document.hidden || window.scrollY > 160) { reste.current = 0; return }
      reste.current -= 1
      choisir(teintes[(teintes.indexOf(teinte) + 1) % teintes.length].nom, false)
    }, 2800)
    return () => window.clearTimeout(id)
  }, [teinte, teintes, choisie, choisir])

  // un mot composé ne se coupe pas : « Saint-Martin » reste d'un bloc
  const mots = site.hero.accent.replaceAll('{teinte}', teinte.nom).split(' ')
  return (
    <section ref={ref} id="haut" className="accueil">
      <Main />
      <div className="dire">
        <h1>
          {site.hero.title}{' '}
          <span key={teinte.nom} className="teinte-nom">{mots.map((m, i) => <Fragment key={i}>{i > 0 && ' '}<span>{m}</span></Fragment>)}</span>
        </h1>
        <p>{site.hero.text}</p>
        <div className="actes">
          <button type="button" className="btn plein" onClick={() => openBooking({ soinId: poseId })}>Réserver cette teinte</button>
          <a className="btn" href="#soins">Tous les soins</a>
        </div>
      </div>
      <Capsules />
    </section>
  )
}
