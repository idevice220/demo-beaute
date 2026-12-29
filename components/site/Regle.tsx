'use client'

import { useMemo, useState, type CSSProperties } from 'react'
import type { CategoryT } from '@/lib/content'
import { openBooking } from '../BookButton'

const eur = (n: number) => `${n.toLocaleString('fr-FR')}\u00a0€`

/** La carte des soins, lue comme une règle : on dit le temps qu'on a, on voit ce qui tient dedans. */
export function Regle({ categories }: { categories: CategoryT[] }) {
  const tous = useMemo(() => categories.flatMap((c) => c.soins), [categories])
  const max = Math.max(30, Math.ceil(Math.max(...tous.map((s) => s.min)) / 15) * 15)
  const [temps, setTemps] = useState(Math.min(45, max))
  const [ouvert, setOuvert] = useState<number | null>(null)
  const dedans = tous.filter((s) => s.min <= temps).length
  const reperes = Array.from({ length: max / 15 }, (_, i) => (i + 1) * 15)

  return (
    <section id="soins" className="regle" style={{ '--p': temps / max } as CSSProperties}>
      <div className="large">
        <h2>J’ai <output htmlFor="temps">{temps}&nbsp;min</output> devant&nbsp;moi.</h2>
        <p className="compte" aria-live="polite">{dedans === 0 ? 'Rien ne tient si vite. Tirez un peu.' : dedans === tous.length ? `Les ${dedans} soins de la carte tiennent dedans.` : `${dedans} soin${dedans > 1 ? 's' : ''} sur ${tous.length} tien${dedans > 1 ? 'nent' : 't'} dedans.`}</p>
      </div>

      <div className="cadran large">
        <div className="tete">
          <label htmlFor="temps">Le temps que j’ai</label>
          <div className="glisse">
            <input id="temps" type="range" min={0} max={max} step={5} value={temps} onChange={(e) => setTemps(Math.max(5, Number(e.target.value)))} aria-valuetext={`${temps} minutes`} />
            <div className="reperes" aria-hidden>{reperes.map((r) => <span key={r} style={{ left: `${(r / max) * 100}%` }}>{r}</span>)}</div>
          </div>
        </div>
        <span className="trait" aria-hidden />

        {categories.map((c) => (
          <div key={c.id} className="famille" style={{ '--img': `url("${c.image}")` } as CSSProperties}>
            <h3>{c.name}</h3>
            <p className="accroche">{c.blurb}</p>
            <ul>
              {c.soins.map((s, i) => {
                const on = ouvert === s.id
                return (
                  <li key={s.id} className={`soin ${s.min > temps ? 'trop' : ''} ${on ? 'on' : ''}`} style={{ '--l': s.min / max, '--y': `${18 + i * 21}%` } as CSSProperties}>
                    <button type="button" className="ligne" aria-expanded={on} aria-controls={`soin-${s.id}`} onClick={() => setOuvert(on ? null : s.id)}>
                      <span className="nom">{s.name}{s.isNew && <em>nouveau</em>}{s.signature && <em>signature</em>}</span>
                      <span className="barre" aria-hidden><i /></span>
                      <span className="prix">{eur(s.price)}</span>
                      <span className="sr-only">, {s.min} minutes</span>
                    </button>
                    <div id={`soin-${s.id}`} className="detail" hidden={!on}>
                      <p><strong>{s.min} min.</strong> {s.desc}</p>
                      <button type="button" className="btn plein" onClick={() => openBooking({ soinId: `s-${s.id}` })}>Réserver</button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
