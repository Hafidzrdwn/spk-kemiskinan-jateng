import { Latex } from '@/components/calc/Latex'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

function Section({ label, children }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-label font-semibold text-muted-foreground uppercase">{label}</h3>
      {children}
    </section>
  )
}

function FormulaBlock({ children }) {
  return <div className="overflow-x-auto rounded-[14px] bg-panel p-4">{children}</div>
}

function ResultRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b py-2 last:border-b-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="num text-sm font-semibold break-all text-ink">{value}</span>
    </div>
  )
}

export function InspectDialog({ open, onOpenChange, inspection }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px]">
        {inspection && (
          <div className="grid min-w-0 gap-5">
            <DialogHeader>
              <DialogTitle>{inspection.title}</DialogTitle>
            </DialogHeader>
            <Section label="Arti">
              <DialogDescription>{inspection.description}</DialogDescription>
            </Section>
            <Section label="Rumus umum">
              <FormulaBlock>
                <Latex latex={inspection.general} display />
              </FormulaBlock>
            </Section>
            <Section label="Substitusi angka">
              <FormulaBlock>
                <div className="grid gap-1">
                  {inspection.steps.map((step) => (
                    <Latex key={step} latex={step} display className="[&_.katex-display]:my-1" />
                  ))}
                </div>
              </FormulaBlock>
            </Section>
            <Section label="Hasil">
              <div>
                <ResultRow label="Presisi penuh" value={inspection.result.full} />
                <ResultRow label="Nilai tampil" value={inspection.result.shown} />
              </div>
            </Section>
            <p className="text-caption text-muted-foreground">
              Angka substitusi dibulatkan 4 desimal agar mudah dibaca. Hasil dihitung dari presisi
              penuh.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
