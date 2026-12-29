'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { X, ArrowLeft, ArrowRight, Check, CalendarPlus, Clock, User } from 'lucide-react'
import type { CategoryT, RituelT, TeamT, TakenSlot } from '@/lib/content'
import type { Site } from '@/lib/settings'
import { bookableDays, slotsFor, dayLabel, dayLong, fmtH, isoDay, pad } from '@/lib/booking'
import type { BookingDetail } from './BookButton'
import { useTeinte } from './site/Nuancier'

type Item = { id: string; name: string; min: number; price: number; cat: string; desc?: string }
const STEPS = ['Soin', 'Praticienne', 'Créneau', 'Coordonnées']
const NONE = 'Sans préférence'
/** Soins des ongles : on propose de garder la teinte essayée sur la page. */
const SE_VERNIT = /semi-permanent|vernis|manucure|ongles|pieds/i

function icsLink(day: Date, h: number, item: Item, siteName: string, address: string) {
  const start = new Date(day)
  start.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0)
  const end = new Date(start.getTime() + item.min * 60_000)
  const f = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${siteName}//FR`, 'BEGIN:VEVENT', `UID:${start.getTime()}@lecrin`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`, `SUMMARY:${siteName} — ${item.name}`, `LOCATION:${address}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body)
}

export function Booking({ categories, rituels, team, site, taken: initialTaken }: { categories: CategoryT[]; rituels: RituelT[]; team: TeamT[]; site: Site; taken: TakenSlot[] }) {
  const ALL = useMemo<Item[]>(() => [
    ...categories.flatMap((c) => c.soins.map((s) => ({ id: `s-${s.id}`, name: s.name, min: s.min, price: s.price, cat: c.name, desc: s.desc || undefined }))),
    ...rituels.map((r) => ({ id: `r-${r.id}`, name: r.name, min: r.min, price: r.price, cat: 'Rituels', desc: r.items.join(' · ') })),
  ], [categories, rituels])
  const TABS = useMemo(() => [...categories.map((c) => c.name), ...(rituels.length ? ['Rituels'] : [])], [categories, rituels])

  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [cat, setCat] = useState(TABS[0] ?? '')
  const [item, setItem] = useState<Item | null>(null)
  const [staff, setStaff] = useState(NONE)
  const [day, setDay] = useState<Date | null>(null)
  const [slot, setSlot] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', note: '' })
  const [done, setDone] = useState(false)
  const [sending, setSending] = useState(false)
  const [days, setDays] = useState<Date[]>([])
  const [taken, setTaken] = useState<TakenSlot[]>(initialTaken)

  const { teinte } = useTeinte()
  const [avecTeinte, setAvecTeinte] = useState(true)
  const vernit = !!item && SE_VERNIT.test(`${item.name} ${item.desc ?? ''}`)
  const boite = useRef<HTMLDivElement>(null)
  const retour = useRef<HTMLElement | null>(null)

  const reset = useCallback(() => {
    setStep(0); setItem(null); setStaff(NONE); setDay(null); setSlot(null); setDone(false); setSending(false)
    setForm({ name: '', email: '', phone: '', note: '' })
    setCat(TABS[0] ?? ''); setAvecTeinte(true)
  }, [TABS])

  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<BookingDetail>).detail || {}
      reset()
      setDays(bookableDays(site.hours))
      if (d.soinId) {
        const it = ALL.find((x) => x.id === d.soinId)
        if (it) { setItem(it); setCat(it.cat); setStep(1) }
      }
      if (d.staff) setStaff(d.staff)
      retour.current = document.activeElement as HTMLElement | null
      setOpen(true)
    }
    window.addEventListener('open-booking', onOpen)
    if (window.location.hash === '#reserver') { setDays(bookableDays(site.hours)); setOpen(true) }
    return () => window.removeEventListener('open-booking', onOpen)
  }, [reset, ALL, site.hours])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); return }
      if (e.key !== 'Tab' || !boite.current) return
      // le clavier reste dans la fenêtre
      const f = [...boite.current.querySelectorAll<HTMLElement>('button:not([disabled]), input, textarea, a[href]')]
      const [a, z] = [f[0], f[f.length - 1]]
      if (e.shiftKey && (document.activeElement === a || document.activeElement === boite.current)) { e.preventDefault(); z?.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a?.focus() }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    boite.current?.focus({ preventScroll: true })
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; retour.current?.focus({ preventScroll: true }) }
  }, [open])

  const list = ALL.filter((x) => x.cat === cat)
  /** Un créneau est pris si la praticienne choisie y est déjà réservée, ou si toute l'équipe l'est. */
  const isTaken = useCallback((date: string, time: string) => {
    const at = taken.filter((t) => t.date === date && t.time === time)
    if (staff !== NONE) return at.some((t) => t.staff === staff || t.staff === NONE && at.length >= team.length)
    return at.length >= Math.max(1, team.length)
  }, [taken, staff, team.length])
  const slots = useMemo(() => (day && item ? slotsFor(site.hours, day, item.min, (time) => isTaken(isoDay(day), time)) : []), [day, item, site.hours, isTaken])
  const emailOk = /\S+@\S+\.\S+/.test(form.email)
  const canNext = step === 0 ? !!item : step === 1 ? true : step === 2 ? day !== null && slot !== null : form.name.trim().length > 1 && emailOk && form.phone.replace(/\D/g, '').length >= 9

  async function confirm() {
    if (!item || !day || slot === null) return
    setSending(true)
    const time = `${pad(Math.floor(slot))}:${pad(Math.round((slot % 1) * 60))}`
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: item.name, staff, date: isoDay(day), time, duration: item.min, price: item.price, name: form.name, email: form.email, phone: form.phone, note: [vernit && avecTeinte ? `Teinte : ${teinte.nom}` : '', form.note.trim()].filter(Boolean).join(' · ') }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 409) { toast.error(data.error || 'Créneau indisponible'); setTaken((t) => [...t, { date: isoDay(day), time, staff }]); setSlot(null); setStep(2); return }
      if (!res.ok) throw new Error()
      setTaken((t) => [...t, { date: isoDay(day), time, staff }])
      setDone(true)
      toast.success('Rendez-vous noté. Il apparaît déjà dans l’agenda de l’espace propriétaire.')
    } catch {
      toast.error('Réservation impossible, réessayez.')
    } finally {
      setSending(false)
    }
  }

  if (!open) return null
  const firstName = form.name.trim().split(' ')[0]

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center voile sm:items-center sm:p-4" onClick={() => setOpen(false)}>
      <div ref={boite} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Réserver un soin" onClick={(e) => e.stopPropagation()} className="fenetre flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-clair shadow-lift sm:rounded-3xl">
        <div className="flex items-center justify-between gap-4 border-b hairline px-5 py-4 sm:px-7">
          <div>
            <p className="font-display text-2xl text-encre">{done ? 'C’est noté' : ['Quel soin ?', 'Avec qui ?', 'Quand ?', 'À quel nom ?'][step]}</p>
          </div>
          {!done && (
            <ol className="hidden items-center gap-2 sm:flex" aria-label="Étapes">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-2">
                  <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-medium ${i < step ? 'bg-vernis text-survernis' : i === step ? 'bg-encre text-clair' : 'teinte-3 doux'}`}>{i < step ? <Check size={14} /> : i + 1}</span>
                  {i < STEPS.length - 1 && <span className="h-px w-5 teinte-3" />}
                </li>
              ))}
            </ol>
          )}
          <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border hairline hover:border-encre" aria-label="Fermer"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {done && item && day && slot !== null ? (
            <div className="flex flex-col items-center py-6 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-vernis text-survernis"><Check size={30} strokeWidth={2.5} /></span>
              <h3 className="mt-5 font-display text-4xl text-encre">À bientôt{firstName ? `, ${firstName}` : ''}.</h3>
              <p className="mt-2 max-w-sm doux">Votre rendez-vous est dans notre agenda.</p>
              <div className="mt-6 w-full max-w-sm rounded-2xl border hairline teinte-2 p-5 text-left">
                <p className="font-display text-2xl">{item.name}</p>
                <p className="mt-1 text-sm doux">{staff === NONE ? 'Praticienne au choix de l’institut' : `avec ${staff}`}</p>
                <p className="mt-3 flex items-center gap-2 text-sm"><Clock size={14} className="text-encre" /> {dayLong(day)} à {fmtH(slot)} · {item.min} min</p>
                <p className="mt-1 text-sm">{site.address}</p>
                {vernit && avecTeinte && <p className="mt-2 flex items-center gap-2 text-sm"><span className="ongle mini" style={{ background: teinte.v }} /> {teinte.nom}, préparée pour vous</p>}
                <p className="mt-3 font-display text-2xl">{item.price.toLocaleString('fr-FR')}&nbsp;€ <span className="text-sm doux">réglés sur place</span></p>
              </div>
              <a href={icsLink(day, slot, item, site.name, site.address)} download="rendez-vous.ics" className="mt-5 inline-flex items-center gap-2 rounded-full bg-encre px-5 py-3 text-sm font-medium text-clair "><CalendarPlus size={16} /> Ajouter à mon agenda</a>
              <button onClick={() => setOpen(false)} className="mt-3 text-sm doux underline-offset-4 hover:underline">Fermer</button>
            </div>
          ) : step === 0 ? (
            <>
              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-3">
                {TABS.map((t) => (
                  <button key={t} onClick={() => setCat(t)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${cat === t ? 'border-encre bg-encre text-clair' : 'hairline text-encre hover:border-encre'}`}>{t}</button>
                ))}
              </div>
              <ul className="divide-y hairline">
                {list.map((s) => {
                  const on = item?.id === s.id
                  return (
                    <li key={s.id}>
                      <button onClick={() => setItem(s)} className={`flex w-full items-center gap-4 px-2 py-3.5 text-left transition-colors ${on ? 'bg-bain' : 'hover:bg-bain'}`}>
                        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-encre bg-encre text-clair' : 'filet'}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-xl text-encre">{s.name}</span>
                          {s.desc && <span className="block truncate text-sm doux">{s.desc}</span>}
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block font-display text-xl">{s.price.toLocaleString('fr-FR')}&nbsp;€</span>
                          <span className="block text-xs doux">{s.min} min</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          ) : step === 1 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={() => setStaff(NONE)} className={`flex items-center gap-4 rounded-2xl border p-4 text-left ${staff === NONE ? 'border-encre bg-bain' : 'hairline hover:border-encre'}`}>
                <span className="grid h-14 w-14 place-items-center rounded-full teinte-3 doux"><User size={22} /></span>
                <span><span className="block font-display text-xl">Sans préférence</span><span className="block text-sm doux">Le premier créneau disponible</span></span>
              </button>
              {team.map((t) => (
                <button key={t.id} onClick={() => setStaff(t.name)} className={`flex items-center gap-4 rounded-2xl border p-4 text-left ${staff === t.name ? 'border-encre bg-bain' : 'hairline hover:border-encre'}`}>
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full teinte-3"><Image src={t.image} alt="" fill sizes="56px" className="object-cover" /></span>
                  <span><span className="block font-display text-xl">{t.name}</span><span className="block text-sm doux">{t.spec}</span></span>
                </button>
              ))}
            </div>
          ) : step === 2 ? (
            <>
              <p className="text-sm">Choisissez un jour</p>
              <div className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-3">
                {days.map((d) => {
                  const on = day?.getTime() === d.getTime()
                  return (
                    <button key={d.toISOString()} onClick={() => { setDay(d); setSlot(null) }} className={`shrink-0 rounded-2xl border px-4 py-2.5 text-center ${on ? 'border-encre bg-encre text-clair' : 'hairline hover:border-encre'}`}>
                      <span className="block text-[11px] uppercase tracking-wider opacity-70">{d.toLocaleDateString('fr-FR', { weekday: 'short' })}</span>
                      <span className="block font-display text-2xl leading-none">{d.getDate()}</span>
                      <span className="block text-[11px] opacity-70">{d.toLocaleDateString('fr-FR', { month: 'short' })}</span>
                    </button>
                  )
                })}
              </div>
              {day ? (
                <>
                  <p className="mt-4 text-sm">{dayLong(day)} · {item?.min} min{staff !== NONE ? ` · avec ${staff}` : ''}</p>
                  <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {slots.map((s) => (
                      <button key={s.h} disabled={s.taken} onClick={() => setSlot(s.h)} className={`rounded-xl border py-2.5 text-sm font-medium transition-colors ${slot === s.h ? 'border-encre bg-encre text-clair' : s.taken ? 'cursor-not-allowed border-transparent teinte-3 opacity-40 line-through' : 'hairline hover:border-encre'}`}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                  {slot !== null && item && <p className="mt-3 text-sm doux">Fin prévue vers {fmtH(slot + item.min / 60)}. Merci d’arriver 5 minutes avant.</p>}
                </>
              ) : (
                <p className="mt-6 text-sm doux">Sélectionnez un jour pour voir les créneaux disponibles.</p>
              )}
            </>
          ) : (
            <div className="grid gap-6 sm:grid-cols-[1fr_0.8fr]">
              <div className="space-y-3">
                {[['name', 'Prénom et nom', 'Marie Dupont', 'text'], ['email', 'E-mail', 'marie@exemple.fr', 'email'], ['phone', 'Téléphone', '06 12 34 56 78', 'tel']].map(([k, l, ph, type]) => (
                  <label key={k} className="block">
                    <span className="block text-sm text-encre">{l}</span>
                    <input type={type} value={form[k as 'name' | 'email' | 'phone']} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={ph} className="mt-1.5 w-full rounded-xl border hairline bg-clair px-4 py-3 text-[15px] outline-none focus:border-encre" />
                  </label>
                ))}
                <label className="block">
                  <span className="block text-sm text-encre">Une précision ? (optionnel)</span>
                  <textarea rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Peau sensible, femme enceinte, cadeau…" className="mt-1.5 w-full rounded-xl border hairline bg-clair px-4 py-3 text-[15px] outline-none focus:border-encre" />
                </label>
              </div>
              <div className="h-fit rounded-2xl teinte-2 p-5">
                <p className="font-display text-2xl">{item?.name}</p>
                <p className="text-sm doux">{staff === NONE ? 'Praticienne au choix' : `avec ${staff}`}</p>
                {day && slot !== null && <p className="mt-3 flex items-center gap-2 text-sm"><Clock size={14} className="text-encre" /> {dayLabel(day)} · {fmtH(slot)}</p>}
                {vernit && (
                  <label className="mt-3 flex cursor-pointer items-center gap-3 border-t hairline pt-3 text-sm">
                    <input type="checkbox" checked={avecTeinte} onChange={(e) => setAvecTeinte(e.target.checked)} className="h-5 w-5 accent-encre" />
                    <span className="ongle mini" style={{ background: teinte.v }} /> En {teinte.nom}
                  </label>
                )}
                <p className="mt-3 border-t hairline pt-3 font-display text-3xl">{item?.price.toLocaleString('fr-FR')}&nbsp;€</p>
                <p className="text-xs doux">Réglé sur place · annulation gratuite jusqu’à 24 h avant</p>
              </div>
            </div>
          )}
        </div>

        {!done && (
          <div className="flex items-center justify-between gap-3 border-t hairline bg-clair px-5 py-4 sm:px-7">
            <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-encre disabled:opacity-30"><ArrowLeft size={16} /> Retour</button>
            <div className="hidden text-sm doux sm:block">{item ? `${item.name} · ${item.min} min · ${item.price.toLocaleString('fr-FR')} €` : 'Choisissez un soin'}</div>
            {step < 3 ? (
              <button onClick={() => setStep((s) => s + 1)} disabled={!canNext} className="inline-flex items-center gap-2 rounded-full bg-encre px-6 py-3 text-sm font-medium text-clair transition-colors disabled:opacity-40">Continuer <ArrowRight size={16} /></button>
            ) : (
              <button onClick={confirm} disabled={!canNext || sending} className="inline-flex items-center gap-2 rounded-full bg-encre px-6 py-3 text-sm font-medium text-clair disabled:opacity-40">{sending ? 'Confirmation…' : 'Confirmer le rendez-vous'}</button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
