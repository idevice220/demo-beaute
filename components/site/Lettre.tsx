'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'

export function Lettre({ title }: { title: string }) {
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSending(true)
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) })
      if (!res.ok) throw new Error()
      toast.success('Inscription enregistrée. Votre adresse apparaît dans l’espace propriétaire de la démo.')
      setEmail('')
    } catch {
      toast.error('Inscription impossible, vérifiez l’adresse.')
    } finally {
      setSending(false)
    }
  }
  return (
    <form className="lettre" onSubmit={submit}>
      <label htmlFor="lettre">{title}</label>
      <div>
        <input id="lettre" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.fr" />
        <button disabled={sending} className="btn plein">Je m’inscris</button>
      </div>
    </form>
  )
}
