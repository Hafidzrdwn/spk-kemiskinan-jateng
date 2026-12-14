import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PAGE_SIZES } from '@/hooks/usePagination'
import { fmtRaw } from '@/lib/format'
import { cn } from '@/lib/utils'

const MAX_PAGE_BUTTONS = 7

function pageNumbers(page, pageCount) {
  if (pageCount <= MAX_PAGE_BUTTONS) return Array.from({ length: pageCount }, (_, i) => i + 1)
  const middle = [page - 1, page, page + 1].filter((n) => n > 1 && n < pageCount)
  return [
    1,
    middle[0] > 2 ? 'gap-start' : null,
    ...middle,
    middle.at(-1) < pageCount - 1 ? 'gap-end' : null,
    pageCount,
  ].filter(Boolean)
}

export function TablePagination({ pagination }) {
  const { page, pageSize, pageCount, total, start, goTo, changePageSize } = pagination
  if (total === 0) return null

  const end = Math.min(start + pageSize, total)

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-small text-muted-foreground">
      <div className="flex flex-wrap items-center gap-4">
        <span className="num">
          Menampilkan {fmtRaw(start + 1)} sampai {fmtRaw(end)} dari {fmtRaw(total)}
        </span>
        <div className="flex items-center gap-2">
          <span>Baris per halaman</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => changePageSize(Number(value))}
          >
            <SelectTrigger size="sm" aria-label="Baris per halaman" className="num">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <nav aria-label="Navigasi halaman tabel" className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Halaman sebelumnya"
          disabled={page === 1}
          onClick={() => goTo(page - 1)}
        >
          <ChevronLeft />
        </Button>
        {pageNumbers(page, pageCount).map((item) =>
          typeof item === 'number' ? (
            <Button
              key={item}
              variant="ghost"
              size="icon-sm"
              aria-label={`Halaman ${item}`}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => goTo(item)}
              className={cn(
                'num',
                item === page && 'bg-brand-800 text-white hover:bg-brand-900 hover:text-white',
              )}
            >
              {item}
            </Button>
          ) : (
            <span key={item} aria-hidden="true" className="px-1">
              …
            </span>
          ),
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Halaman berikutnya"
          disabled={page === pageCount}
          onClick={() => goTo(page + 1)}
        >
          <ChevronRight />
        </Button>
      </nav>
    </div>
  )
}
