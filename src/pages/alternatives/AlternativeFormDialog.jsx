import { useState } from 'react'
import { FormDialogBody } from '@/components/common/FormDialogBody'
import { FormField } from '@/components/common/FormField'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { fieldProps } from '@/lib/utils'
import { DESCRIPTION_MAX, codeError, hasErrors, maxLengthError, nameError } from '@/lib/validation'

function validate(values) {
  return {
    code: codeError(values.code),
    name: nameError(values.name),
    description: maxLengthError(
      values.description,
      DESCRIPTION_MAX,
      'Deskripsi maksimal 1000 karakter.',
    ),
  }
}

function AlternativeForm({ alternative, defaultCode, pending, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    code: alternative?.code ?? defaultCode,
    name: alternative?.name ?? '',
    description: alternative?.description ?? '',
  })
  const [errors, setErrors] = useState({})

  const bindText = (field) => ({
    ...fieldProps(`alternative-${field}`, errors[field]),
    value: values[field],
    onChange: (event) => setValues((current) => ({ ...current, [field]: event.target.value })),
  })

  async function handleSubmit() {
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    await onSubmit(values)
  }

  return (
    <FormDialogBody
      title={alternative ? 'Ubah alternatif' : 'Tambah alternatif'}
      description="Alternatif adalah pilihan yang akan diperingkat."
      pending={pending}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <div className="grid gap-5 sm:grid-cols-[140px_1fr]">
        <FormField id="alternative-code" label="Kode" error={errors.code}>
          <Input {...bindText('code')} />
        </FormField>
        <FormField id="alternative-name" label="Nama" error={errors.name}>
          <Input {...bindText('name')} autoFocus />
        </FormField>
      </div>
      <FormField
        id="alternative-description"
        label="Deskripsi (opsional)"
        error={errors.description}
      >
        <Textarea {...bindText('description')} rows={3} />
      </FormField>
    </FormDialogBody>
  )
}

export function AlternativeFormDialog({
  open,
  onOpenChange,
  alternative,
  defaultCode,
  pending,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <AlternativeForm
          alternative={alternative}
          defaultCode={defaultCode}
          pending={pending}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
