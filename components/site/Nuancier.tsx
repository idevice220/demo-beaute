'use client'

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Teinte } from '@/lib/teintes'

type Ctx = { teintes: Teinte[]; teinte: Teinte; avant: Teinte; choisie: boolean; choisir: (nom: string, parLaVisiteuse?: boolean) => void }
const NuancierContext = createContext<Ctx | null>(null)

export function useTeinte() {
  const c = useContext(NuancierContext)
  if (!c) throw new Error('useTeinte doit être utilisé dans <Nuancier>')
  return c
}

/** Enveloppe de la page : la teinte choisie devient la couleur de tout ce qu'elle contient. */
export function Nuancier({ teintes, children }: { teintes: Teinte[]; children: ReactNode }) {
  const [etat, setEtat] = useState({ i: 0, avant: 0 })
  const [choisie, setChoisie] = useState(false)
  const teinte = teintes[etat.i] ?? teintes[0]
  const avant = teintes[etat.avant] ?? teintes[0]

  const choisir = useCallback((nom: string, parLaVisiteuse = true) => {
    const i = teintes.findIndex((t) => t.nom === nom)
    if (i < 0) return
    if (parLaVisiteuse) setChoisie(true)
    setEtat((e) => (e.i === i ? e : { i, avant: e.i }))
  }, [teintes])

  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute('content', teinte.f) }, [teinte])

  const value = useMemo(() => ({ teintes, teinte, avant, choisie, choisir }), [teintes, teinte, avant, choisie, choisir])
  const style = { '--v': teinte.v, '--t': teinte.t, '--f': teinte.f, '--c': teinte.c, '--e': teinte.e, '--o': teinte.o } as CSSProperties
  return (
    <NuancierContext.Provider value={value}>
      <div className="ecrin" style={style}>{children}</div>
    </NuancierContext.Provider>
  )
}

/** Les capsules de vernis, comme sur l'anneau de l'institut. */
export function Capsules({ className = '', onPick }: { className?: string; onPick?: () => void }) {
  const { teintes, teinte, choisir } = useTeinte()
  const groupe = useId()
  const ref = useRef<HTMLDivElement>(null)

  // la capsule choisie reste visible quand la rangée défile (téléphone)
  useEffect(() => {
    const r = ref.current
    const el = r?.querySelector<HTMLElement>('[data-on="true"]')
    if (r && el && r.scrollWidth > r.clientWidth) r.scrollTo({ left: el.offsetLeft - r.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' })
  }, [teinte])

  return (
    <div ref={ref} role="radiogroup" aria-label="Teinte de vernis" className={`capsules ${className}`}>
      {teintes.map((t) => (
        <label key={t.nom} className="capsule" data-on={t.nom === teinte.nom} title={t.nom}>
          <input type="radio" name={groupe} value={t.nom} checked={t.nom === teinte.nom} onChange={() => { choisir(t.nom); onPick?.() }} aria-label={t.nom} />
          <span className="ongle" style={{ background: t.v }} aria-hidden />
        </label>
      ))}
    </div>
  )
}

/** Changer de teinte depuis n'importe quel endroit de la page. */
export function BoutonTeinte({ className = '', haut = false }: { className?: string; haut?: boolean }) {
  const { teinte } = useTeinte()
  const [ouvert, setOuvert] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ouvert) return
    const clic = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOuvert(false) }
    const touche = (e: KeyboardEvent) => { if (e.key === 'Escape') setOuvert(false) }
    document.addEventListener('pointerdown', clic)
    document.addEventListener('keydown', touche)
    return () => { document.removeEventListener('pointerdown', clic); document.removeEventListener('keydown', touche) }
  }, [ouvert])
  return (
    <div ref={ref} className={`bouton-teinte ${className}`}>
      <button type="button" aria-expanded={ouvert} onClick={() => setOuvert((o) => !o)}>
        <span className="ongle" style={{ background: teinte.v }} aria-hidden />
        <span className="nom"><span className="sr-only">Changer de teinte, actuellement </span>{teinte.nom}</span>
      </button>
      {ouvert && <div className={`panneau ${haut ? 'haut' : ''}`}><Capsules /></div>}
    </div>
  )
}
