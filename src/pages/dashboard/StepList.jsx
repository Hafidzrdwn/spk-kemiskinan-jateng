import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

function stepState(step) {
  if (step.done) return 'Selesai'
  if (step.current) return 'Sedang dikerjakan'
  return 'Belum'
}

function StepMarker({ step, number }) {
  if (step.done) {
    return (
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
        <Check className="size-4" strokeWidth={2.5} />
      </span>
    )
  }
  if (step.current) {
    return (
      <span className="num flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-400 text-caption font-semibold text-white">
        {number}
      </span>
    )
  }
  return <span className="size-7 shrink-0 rounded-full border border-brand-200 bg-hatch" />
}

export function StepList({ steps }) {
  return (
    <ol className="flex flex-col gap-1">
      {steps.map((step, index) => (
        <li key={step.key}>
          <Link
            to={step.to}
            data-testid={`step-${step.key}`}
            data-state={stepState(step)}
            className={cn(
              'flex items-center gap-3 rounded-[10px] px-2 py-1.5 text-sm hover:bg-brand-50',
              step.current ? 'bg-brand-50 font-semibold text-ink' : 'text-body',
            )}
          >
            <StepMarker step={step} number={index + 1} />
            <span className="flex-1">{step.label}</span>
            <span className="sr-only">{stepState(step)}</span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
