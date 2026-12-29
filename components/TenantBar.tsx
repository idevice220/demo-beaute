'use client'

import { useState } from 'react'

/** Bandeau affiché quand la visiteuse regarde sa propre copie de la démo. */
export function TenantBar() {
  const [busy, setBusy] = useState(false)
  async function leave() {
    setBusy(true)
    await fetch('/api/demo/leave', { method: 'POST' })
    window.location.reload()
  }
  return (
    <p className="bandeau">
      <span>Vous voyez votre propre copie de la démo&nbsp;: vos changements ne sont visibles que par vous.</span>
      <span><a href="/admin">Espace propriétaire</a> <button type="button" onClick={leave} disabled={busy}>Revenir à l’original</button></span>
    </p>
  )
}
