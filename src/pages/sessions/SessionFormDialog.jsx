import { useState } from 'react'
import { FormDialogBody } from '@/components/common/FormDialogBody'
import { FormField } from '@/components/common/FormField'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { fieldProps } from '@/lib/utils'
import { DESCRIPTION_MAX, hasErrors, maxLengthError } from '@/lib/validation'

const SESSION_NAME_MAX = 120

function validate({ name, description }) {
  const trimmedName = name.trim()
  return {
    name:
      (trimmedName === '' && 'Nama session wajib diisi.') ||
      (trimmedName.length > SESSION_NAME_MAX && 'Nama session maksimal 120 karakter.') ||
      null,
    description: maxLengthError(description, DESCRIPTION_MAX, 'Deskripsi maksimal 1000 karakter.'),
  }
}

function SessionForm({ session, pending, onSubmit, onCancel }) {
  const isEdit = Boolean(session)
  const [values, setValues] = useState({
    name: session?.name ?? '',
    description: session?.description ?? '',
    withPreset: false,
  })
  const [errors, setErrors] = useState({})

  const update = (field, value) => setValues((current) => ({ ...current, [field]: value }))

  async function handleSubmit() {
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    await onSubmit(values)
  }

  return (
    <FormDialogBody
      title={isEdit ? 'Ubah session' : 'Buat session'}
      description={
        isEdit
          ? 'Perbarui nama atau deskripsi session.'
          : 'Session adalah ruang kerja berisi kriteria, alternatif, nilai, dan perbandingan AHP.'
      }
      pending={pending}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <FormField id="session-name" label="Nama session" error={errors.name}>
        <Input
          {...fieldProps('session-name', errors.name)}
          value={values.name}
          onChange={(event) => update('name', event.target.value)}
          autoFocus
        />
      </FormField>

      <FormField id="session-description" label="Deskripsi (opsional)" error={errors.description}>
        <Textarea
          {...fieldProps('session-description', errors.description)}
          rows={3}
          value={values.description}
          onChange={(event) => update('description', event.target.value)}
        />
      </FormField>

      {!isEdit && (
        <div className="flex items-center gap-3">
          <Checkbox
            id="session-preset"
            checked={values.withPreset}
            onCheckedChange={(checked) => update('withPreset', checked === true)}
          />
          <Label htmlFor="session-preset" className="font-normal text-body">
            Langsung isi dengan data BPS Jateng 2025
          </Label>
        </div>
      )}
    </FormDialogBody>
  )
}

export function SessionFormDialog({ open, onOpenChange, session, pending, onSubmit }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <SessionForm
          session={session}
          pending={pending}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
