import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function RowActions({ onEdit, onDelete, className, children }) {
  return (
    <div className={cn('ml-auto flex items-center justify-end gap-1', className)}>
      {children}
      <Button variant="ghost" size="sm" onClick={onEdit}>
        Ubah
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-danger-fg hover:bg-danger-bg hover:text-danger-fg"
        onClick={onDelete}
      >
        Hapus
      </Button>
    </div>
  )
}
