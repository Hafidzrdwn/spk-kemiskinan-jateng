import { CircleCheck, Database, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { IconAction } from '@/components/common/IconAction'
import { TruncatedText } from '@/components/common/TruncatedText'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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

function MoreActions({ session, isActive, presetPending, actions }) {
  const canLoadPreset = isEmptySession(session)
  if (isActive && !canLoadPreset && !presetPending) {
    return <span aria-hidden="true" className="size-8" />
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconAction label="Aksi lain" icon={MoreHorizontal} pending={presetPending} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[248px]">
        {!isActive && (
          <DropdownMenuItem onSelect={() => actions.onActivate(session)}>
            <CircleCheck />
            Aktifkan
          </DropdownMenuItem>
        )}
        {canLoadPreset && (
          <DropdownMenuItem onSelect={() => actions.onLoadPreset(session)}>
            <Database />
            Muat preset BPS Jateng 2025
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SessionActions({ session, isActive, presetPending, actions }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <IconAction label="Ubah" icon={Pencil} onClick={() => actions.onEdit(session)} />
      <IconAction
        label="Hapus"
        icon={Trash2}
        tone="danger"
        onClick={() => actions.onDelete(session)}
      />
      <MoreActions
        session={session}
        isActive={isActive}
        presetPending={presetPending}
        actions={actions}
      />
    </div>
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
            <TableHead>
              <span className="sr-only">Aksi</span>
            </TableHead>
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
                    {isActive && <Badge className="shrink-0">Aktif</Badge>}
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
                <TableCell>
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
