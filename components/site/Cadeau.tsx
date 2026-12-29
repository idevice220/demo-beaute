'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { useTeinte } from './Nuancier'

export function Cadeau({ amounts, nom }: { amounts: number[]; nom: string }) {
  const list = amounts.length ? amounts : [50, 80, 120, 150]
  const { teinte } = useTeinte()
  const [amount, setAmount] = useState(list[1] ?? list[0])
  const [custom, setCustom] = useState('')
  const [to, setTo] = useState('')
  const [from, setFrom] = useState('')
  const [msg, setMsg] = useState('')
  const [mode, setMode] = useState<'email' | 'ecrin'>('email')
  const [sending, setSending] = useState(false)
  const value = custom ? Math.max(20, Math.min(500, Number(custom) || 0)) : amount

  async function order(e: React.FormEvent) {
    e.preventDefault()
    setSending(true)
    try {
      const res = await fetch('/api/gifts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: value, to, from, message: msg, mode }) })
      if (!res.ok) throw new Error()
      toast.success(`Carte de ${value} € pour ${to || 'votre proche'} commandée. Elle apparaît dans l’espace propriétaire de la démo, sans paiement.`)
      setTo(''); setFrom(''); setMsg('')
    } catch {
      toast.error('Commande impossible, réessayez.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="cadeau" className="cadeau">
      <div className="large">
        <h2>À offrir, en {teinte.nom}.</h2>
        <div className="carte" aria-hidden>
          <span className="ongle" />
          <p className="qui">{nom}</p>
          <p className="montant">{value}&nbsp;€</p>
          <p className="pour">Pour {to || 'quelqu’un que vous aimez'}{from && <>, de la part de {from}</>}</p>
          {msg && <p className="mot">«&nbsp;{msg}&nbsp;»</p>}
        </div>
        <form onSubmit={order}>
          <fieldset>
            <legend>Montant</legend>
            <div className="choix">
              {list.map((a) => (
                <button type="button" key={a} aria-pressed={!custom && amount === a} onClick={() => { setAmount(a); setCustom('') }}>{a}&nbsp;€</button>
              ))}
              <input value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" placeholder="Autre" aria-label="Autre montant, de 20 à 500 euros" />
            </div>
          </fieldset>
          <label>Pour<input value={to} maxLength={60} onChange={(e) => setTo(e.target.value)} placeholder="Maman" /></label>
          <label>De la part de<input value={from} maxLength={60} onChange={(e) => setFrom(e.target.value)} placeholder="Julie" /></label>
          <label className="tout">Un petit mot<input value={msg} maxLength={60} onChange={(e) => setMsg(e.target.value)} placeholder="Joyeux anniversaire" /></label>
          <fieldset className="tout">
            <legend>Remise</legend>
            <div className="choix">
              <button type="button" aria-pressed={mode === 'email'} onClick={() => setMode('email')}>Par e-mail</button>
              <button type="button" aria-pressed={mode === 'ecrin'} onClick={() => setMode('ecrin')}>Dans un écrin, à retirer</button>
            </div>
          </fieldset>
          <button disabled={sending} className="btn plein tout">{sending ? 'Commande en cours' : `Offrir ${value} €`}</button>
          <p className="tout fin">Valable 12 mois sur tous les soins.</p>
        </form>
      </div>
    </section>
  )
}
