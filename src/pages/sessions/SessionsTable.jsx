import { Loader2 } from 'lucide-react'
import { RowActions } from '@/components/common/RowActions'
import { TruncatedText } from '@/components/common/TruncatedText'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { fmtDate, fmtRaw } from '@/lib/format'

function isEmptySession(session) {
  return session.criteriaCount === 0 && session.alternativesCount === 0
}

function SessionActions({ session, isActive, presetPending, actions }) {
  return (
    <RowActions
      className="max-w-[300px] flex-wrap"
      onEdit={() => actions.onEdit(session)}
      onDelete={() => actions.onDelete(session)}
    >
      {isEmptySession(session) && (
        <Button
          variant="ghost"
          size="sm"
          disabled={presetPending}
          onClick={() => actions.onLoadPreset(session)}
        >
          {presetPending && <Loader2 className="animate-spin" />}
          Muat preset BPS Jateng 2025
        </Button>
      )}
      {!isActive && (
        <Button variant="ghost" size="sm" onClick={() => actions.onActivate(session)}>
          Aktifkan
        </Button>
      )}
    </RowActions>
  )
}

export function SessionsTable({ sessions, activeSessionId, presetPendingId, actions }) {
  return (
    <div className="overflow-hidden rounded-table border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Nama</TableHead>
            <TableHead className="w-full">Deskripsi</TableHead>
            <TableHead className="text-right">Kriteria</TableHead>
            <TableHead className="text-right">Alternatif</TableHead>
            <TableHead>Dibuat</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => {
            const isActive = session.id === activeSessionId
            return (
              <TableRow key={session.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="max-w-[240px] truncate font-semibold text-ink">
                      {session.name}
                    </span>
                    {isActive && <Badge>Aktif</Badge>}
                  </div>
                </TableCell>
                <TableCell className="w-full max-w-0 text-muted-foreground">
                  <TruncatedText text={session.description} />
                </TableCell>
                <TableCell className="num text-right">{fmtRaw(session.criteriaCount)}</TableCell>
                <TableCell className="num text-right">
                  {fmtRaw(session.alternativesCount)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {fmtDate(session.created_at)}
                </TableCell>
                <TableCell className="min-w-[300px] whitespace-normal">
                  <SessionActions
                    session={session}
                    isActive={isActive}
                    presetPending={presetPendingId === session.id}
                    actions={actions}
                  />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
