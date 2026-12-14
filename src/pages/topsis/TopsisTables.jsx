import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

const STICKY_CELL = 'sticky left-0 z-10 border-r bg-card'
const STICKY_SUMMARY = 'sticky left-0 z-10 border-r bg-table-head font-semibold text-ink'
const NUMBER_CELL = 'num text-right'

function TableFrame({ children }) {
  return (
    <div className="overflow-hidden rounded-table border">
      <Table>{children}</Table>
    </div>
  )
}

function SummaryRow({ label, criteria, render }) {
  return (
    <TableRow className="bg-table-head hover:bg-table-head">
      <TableCell className={STICKY_SUMMARY}>{label}</TableCell>
      {criteria.map((criterion, j) => (
        <TableCell key={criterion.id} className={`${NUMBER_CELL} font-semibold text-ink`}>
          {render(j)}
        </TableCell>
      ))}
    </TableRow>
  )
}

function AlternativeLabel({ alternative }) {
  return (
    <>
      <span className="mr-2 font-semibold text-ink">{alternative.code}</span>
      <span className="text-body">{alternative.name}</span>
    </>
  )
}

export function AlternativeMatrix({
  criteria,
  alternatives,
  renderHeader = (criterion) => criterion.code,
  headRows = [],
  renderCell,
  footRows = [],
}) {
  return (
    <TableFrame>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={`${STICKY_CELL} bg-table-head align-bottom`}>Alternatif</TableHead>
          {criteria.map((criterion) => (
            <TableHead
              key={criterion.id}
              className="h-auto min-w-[120px] py-2.5 text-right align-bottom font-semibold text-ink"
            >
              {renderHeader(criterion)}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {headRows.map((row) => (
          <SummaryRow key={row.key} label={row.label} criteria={criteria} render={row.render} />
        ))}
        {alternatives.map((alternative, i) => (
          <TableRow key={alternative.id} className="group">
            <TableCell className={`${STICKY_CELL} group-hover:bg-brand-50`}>
              <AlternativeLabel alternative={alternative} />
            </TableCell>
            {criteria.map((criterion, j) => (
              <TableCell key={criterion.id} className={NUMBER_CELL}>
                {renderCell(i, j)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
      {footRows.length > 0 && (
        <TableFooter>
          {footRows.map((row) => (
            <SummaryRow key={row.key} label={row.label} criteria={criteria} render={row.render} />
          ))}
        </TableFooter>
      )}
    </TableFrame>
  )
}

export function CriteriaRows({ criteria, rows }) {
  return (
    <TableFrame>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={`${STICKY_CELL} bg-table-head`}>Keterangan</TableHead>
          {criteria.map((criterion) => (
            <TableHead
              key={criterion.id}
              className="min-w-[140px] text-right font-semibold text-ink"
            >
              {criterion.code}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key} className="group">
            <TableCell className={`${STICKY_CELL} font-semibold text-ink group-hover:bg-brand-50`}>
              {row.label}
            </TableCell>
            {criteria.map((criterion, j) => (
              <TableCell key={criterion.id} className={cn('text-right', row.className)}>
                {row.render(j)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </TableFrame>
  )
}

export function AlternativeList({ alternatives, columns }) {
  return (
    <TableFrame>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={`${STICKY_CELL} bg-table-head`}>Kode</TableHead>
          <TableHead>Nama</TableHead>
          {columns.map((column) => (
            <TableHead key={column.key} className="text-right">
              {column.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {alternatives.map((alternative, i) => (
          <TableRow key={alternative.id} className="group">
            <TableCell className={`${STICKY_CELL} font-semibold text-ink group-hover:bg-brand-50`}>
              {alternative.code}
            </TableCell>
            <TableCell className="text-body">{alternative.name}</TableCell>
            {columns.map((column) => (
              <TableCell key={column.key} className={cn(NUMBER_CELL, column.className)}>
                {column.render(i)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </TableFrame>
  )
}
