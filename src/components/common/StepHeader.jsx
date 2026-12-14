export function StepHeader({ number, title, formula, meaning }) {
  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-800 text-small font-semibold text-white">
          {number}
        </span>
        <h3 className="text-title font-semibold text-ink">{title}</h3>
        {formula && (
          <span className="rounded-full bg-panel px-3 py-1 text-caption text-body">{formula}</span>
        )}
      </div>
      {meaning && <p className="mt-2 text-sm text-muted-foreground">{meaning}</p>}
    </div>
  )
}
