import { useState } from 'react'

// Target tetap disimpan setelah dialog ditutup agar judul tidak berubah selama animasi tutup.
export function useDialogTarget() {
  const [state, setState] = useState({ open: false, target: null })

  const show = (target = null) => setState({ open: true, target })
  const close = () => setState((current) => ({ ...current, open: false }))
  const onOpenChange = (open) => {
    if (!open) close()
  }

  return { ...state, show, close, onOpenChange }
}
