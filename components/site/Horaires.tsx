'use client'

import { useEffect, useState } from 'react'
import { DAY_NAMES, WEEK, fmt, getStatus, type HoursConfigRow, type HoursMap } from '@/lib/hours'

/** Les horaires en règle, comme la carte des soins, avec le jour même et l'heure qu'il est. */
export function Horaires({ config, hours }: { config: HoursConfigRow[]; hours: HoursMap }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const f = () => setNow(new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' })))
    f()
    const id = setInterval(f, 60_000)
    return () => clearInterval(id)
  }, [])
  const ouverts = WEEK.map((d) => hours[d]).filter((h): h is { open: number; close: number } => !!h)
  const de = ouverts.length ? Math.floor(Math.min(...ouverts.map((h) => h.open))) : 9
  const a = ouverts.length ? Math.ceil(Math.max(...ouverts.map((h) => h.close))) : 19
  const pc = (h: number) => Math.max(0, Math.min(100, ((h - de) / (a - de)) * 100))
  const h = now ? now.getHours() + now.getMinutes() / 60 : 0
  return (
    <div className="horaires">
      <p className="statut">{now ? getStatus(hours, now).label : 'Horaires'}</p>
      <ul>
        {WEEK.map((d) => {
          const r = config.find((x) => x.day === d)
          const j = hours[d]
          const auj = now?.getDay() === d
          return (
            <li key={d} className={auj ? 'auj' : ''}>
              <span>{DAY_NAMES[d]}</span>
              <span className="plage" aria-hidden>{j && <i style={{ left: `${pc(j.open)}%`, right: `${100 - pc(j.close)}%` }} />}{auj && j && h >= de && h <= a && <b style={{ left: `${pc(h)}%` }} />}</span>
              <span className="h">{j ? `${fmt(j.open)} à ${fmt(j.close)}` : 'fermé'}{r?.note ? `, ${r.note}` : ''}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
