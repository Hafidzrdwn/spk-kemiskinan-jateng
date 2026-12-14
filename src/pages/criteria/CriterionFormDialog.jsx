import { useState } from 'react'
import { FormDialogBody } from '@/components/common/FormDialogBody'
import { FormField } from '@/components/common/FormField'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { fieldProps } from '@/lib/utils'
import { DESCRIPTION_MAX, codeError, hasErrors, maxLengthError, nameError } from '@/lib/validation'

const UNIT_MAX = 50

const TYPE_HINTS = {
  benefit: 'Benefit: Makin besar nilainya, makin diprioritaskan.',
  cost: 'Cost: Makin kecil nilainya, makin diprioritaskan.',
}

function validate(values) {
  return {
    code: codeError(values.code),
    name: nameError(values.name),
    unit: maxLengthError(values.unit, UNIT_MAX, 'Satuan maksimal 50 karakter.'),
    description: maxLengthError(
      values.description,
      DESCRIPTION_MAX,
      'Deskripsi maksimal 1000 karakter.',
    ),
  }
}

function CriterionForm({ criterion, defaultCode, pending, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    code: criterion?.code ?? defaultCode,
    name: criterion?.name ?? '',
    unit: criterion?.unit ?? '',
    type: criterion?.type ?? 'benefit',
    description: criterion?.description ?? '',
  })
  const [errors, setErrors] = useState({})

  const update = (field, value) => setValues((current) => ({ ...current, [field]: value }))
  const bindText = (field) => ({
    ...fieldProps(`criterion-${field}`, errors[field]),
    value: values[field],
    onChange: (event) => update(field, event.target.value),
  })

  async function handleSubmit() {
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    await onSubmit(values)
  }

  return (
    <FormDialogBody
      title={criterion ? 'Ubah kriteria' : 'Tambah kriteria'}
      description="Kriteria menjadi dasar penilaian setiap alternatif."
      pending={pending}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <div className="grid gap-5 sm:grid-cols-[140px_1fr]">
        <FormField id="criterion-code" label="Kode" error={errors.code}>
          <Input {...bindText('code')} />
        </FormField>
        <FormField id="criterion-name" label="Nama" error={errors.name}>
          <Input {...bindText('name')} autoFocus />
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="criterion-unit" label="Satuan (opsional)" error={errors.unit}>
          <Input {...bindText('unit')} />
        </FormField>
        <FormField id="criterion-type" label="Jenis">
          <Select value={values.type} onValueChange={(value) => update('type', value)}>
            <SelectTrigger id="criterion-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="benefit">Benefit</SelectItem>
              <SelectItem value="cost">Cost</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
      </div>
      <p className="-mt-2 text-caption text-muted-foreground">{TYPE_HINTS[values.type]}</p>

      <FormField id="criterion-description" label="Deskripsi (opsional)" error={errors.description}>
        <Textarea {...bindText('description')} rows={3} />
      </FormField>
    </FormDialogBody>
  )
}

export function CriterionFormDialog({
  open,
  onOpenChange,
  criterion,
  defaultCode,
  pending,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <CriterionForm
          criterion={criterion}
          defaultCode={defaultCode}
          pending={pending}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
