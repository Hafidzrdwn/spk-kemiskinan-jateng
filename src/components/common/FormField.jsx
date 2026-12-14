import { Label } from '@/components/ui/label'

export function FormField({ id, label, error, hint, children }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-caption text-muted-foreground">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="text-caption text-danger-fg">
          {error}
        </p>
      )}
    </div>
  )
}
