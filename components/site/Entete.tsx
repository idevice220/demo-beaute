'use client'

import { useEffect, useState } from 'react'
import type { Site } from '@/lib/settings'
import { openBooking } from '../BookButton'
import { BoutonTeinte } from './Nuancier'

const LIENS = [['#soins', 'Soins'], ['#rituels', 'Rituels'], ['#equipe', 'L’équipe'], ['#cadeau', 'Carte cadeau'], ['#venir', 'Venir']] as const

export function Entete({ site }: { site: Site }) {
  const [bas, setBas] = useState(false)
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const f = () => setBas(window.scrollY > window.innerHeight * 0.7)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => {
    if (!menu) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [menu])
  return (
    <>
      <header className={`entete ${bas ? 'pose' : ''} ${menu ? 'ouvert' : ''}`}>
        <a href="#haut" className="marque" aria-label={`${site.name}, ${site.tagline}, haut de page`}>{site.name}</a>
        <nav id="menu" aria-label="Sections">{LIENS.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)}>{l}</a>)}</nav>
        {bas && <BoutonTeinte className="ordi" />}
        <button type="button" className="btn plein ordi" onClick={() => openBooking()}>Réserver</button>
        <button type="button" className="menu" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu((m) => !m)}>{menu ? 'Fermer' : 'Menu'}</button>
      </header>
      <div className={`barre-mobile ${bas ? 'vue' : ''}`} inert={bas ? undefined : ('' as unknown as boolean)}>
        <BoutonTeinte haut />
        <button type="button" className="btn plein" onClick={() => openBooking()}>Réserver</button>
      </div>
    </>
  )
}
