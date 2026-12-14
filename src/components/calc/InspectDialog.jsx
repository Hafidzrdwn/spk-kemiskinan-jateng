import { Latex } from '@/components/calc/Latex'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

function Section({ label, children }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-label font-semibold text-muted-foreground uppercase">{label}</h3>
      {children}
    </section>
  )
}

function FormulaBlock({ children }) {
  return (
    <div className="overflow-x-auto rounded-[14px] bg-panel px-4 py-3 [&_.katex-display]:my-0">
      {children}
    </div>
  )
}

function ResultCard({ label, value, emphasis = false }) {
  return (
    <div
      className={cn(
        'grid min-w-0 gap-1 rounded-[14px] border px-4 py-3',
        emphasis && 'border-brand-200 bg-brand-50',
      )}
    >
      <span className="text-caption font-medium text-muted-foreground">{label}</span>
      <span
        className={cn(
          'num font-semibold break-all',
          emphasis ? 'text-h2 text-brand-800' : 'text-sm text-ink',
        )}
      >
        {value}
      </span>
    </div>
  )
}

export function InspectDialog({ open, onOpenChange, inspection }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col gap-0 overflow-hidden p-0 sm:max-w-[680px]">
        {inspection && (
          <>
            <DialogHeader className="gap-1.5 border-b px-6 pt-6 pb-4 pr-12">
              <DialogTitle>{inspection.title}</DialogTitle>
              <DialogDescription>{inspection.description}</DialogDescription>
            </DialogHeader>
            <div className="grid min-h-0 gap-5 overflow-y-auto px-6 py-5">
              <Section label="Rumus umum">
                <FormulaBlock>
                  <Latex latex={inspection.general} display />
                </FormulaBlock>
              </Section>
              <Section label="Substitusi angka">
                <FormulaBlock>
                  <div className="grid gap-2">
                    {inspection.steps.map((step) => (
                      <Latex key={step} latex={step} display />
                    ))}
                  </div>
                </FormulaBlock>
              </Section>
              <Section label="Hasil">
                <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                  <ResultCard label="Nilai tampil" value={inspection.result.shown} emphasis />
                  <ResultCard label="Presisi penuh" value={inspection.result.full} />
                </div>
              </Section>
            </div>
            <p className="border-t px-6 py-3 text-caption text-muted-foreground">
              Angka substitusi dibulatkan 4 desimal agar mudah dibaca. Hasil dihitung dari presisi
              penuh.
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
