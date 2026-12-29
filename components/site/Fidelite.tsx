'use client'

import { useState } from 'react'
import { useTeinte } from './Nuancier'

const HAUTEURS = [0.74, 0.92, 1, 0.9, 0.78]

/** La carte de fidélité : dix ongles, un par visite. */
export function Fidelite({ title, text }: { title: string; text: string }) {
  const { teintes, teinte } = useTeinte()
  const [n, setN] = useState(3)
  const couleur = (i: number) => (i === n - 1 ? teinte.v : teintes[(i * 3 + 1) % teintes.length].v)
  return (
    <section className="fidelite">
      <div className="large">
        <h2>{title}</h2>
        <p className="texte">{text}</p>
        <div className="mains">
          {[0, 5].map((d) => (
            <div key={d}>
              {HAUTEURS.map((h, j) => {
                const i = d + j
                const peint = i < n
                return (
                  <button key={i} type="button" style={{ height: `${h * 100}%` }} className={`ongle ${peint ? 'peint-ok' : ''} ${i === 9 ? 'offert' : ''}`} aria-pressed={peint} aria-label={i === 9 ? 'Dixième visite, offerte' : `Visite ${i + 1}`} onClick={() => setN(i + 1 === n ? i : i + 1)}>
                    <i style={{ background: couleur(i) }} />
                    <span>{i === 9 ? 'offert' : i + 1}</span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <p className="etat" aria-live="polite">{n === 0 ? 'Touchez un ongle pour le peindre.' : n === 10 ? 'Dix visites. Ce soin-là est pour nous.' : `${n}${n === 1 ? 're' : 'e'} visite. Encore ${10 - n} ongle${10 - n > 1 ? 's' : ''} à peindre.`}</p>
      </div>
    </section>
  )
}
