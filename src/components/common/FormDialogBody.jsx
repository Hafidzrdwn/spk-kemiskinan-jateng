import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { LoadingButton } from '@/components/common/LoadingButton'
import { Button } from '@/components/ui/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function FormDialogBody({ title, description, pending, onSubmit, onCancel, children }) {
  const [serverError, setServerError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError(null)
    try {
      await onSubmit()
    } catch (error) {
      setServerError(error.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {children}
      {serverError && (
        <Alert variant="destructive" className="border-danger-border bg-danger-bg">
          <CircleAlert />
          <AlertDescription className="text-danger-fg">{serverError}</AlertDescription>
        </Alert>
      )}
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={pending}>
          Batal
        </Button>
        <LoadingButton type="submit" pending={pending}>
          Simpan
        </LoadingButton>
      </DialogFooter>
    </form>
  )
}
