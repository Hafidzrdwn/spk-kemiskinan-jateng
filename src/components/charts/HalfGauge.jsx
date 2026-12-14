import { useId } from 'react'

const WIDTH = 260
const RADIUS = 102
const STROKE = 28
const CENTER_X = WIDTH / 2
const CENTER_Y = RADIUS + STROKE / 2 + 2
const HEIGHT = CENTER_Y + STROKE / 2 + 2
// Ujung bulat menjorok setengah tebal busur, jadi sisi segmen yang bertemu segmen lain dimundurkan
// sejauh itu ditambah celah kecil agar ujungnya tidak saling menimpa.
const JOINT_PAD = (STROKE / 2 + 4) / (Math.PI * RADIUS)

function pointAt(fraction) {
  const angle = Math.PI * (1 - fraction)
  return [CENTER_X + RADIUS * Math.cos(angle), CENTER_Y - RADIUS * Math.sin(angle)]
}

function arcPath(from, to) {
  const [x1, y1] = pointAt(from)
  const [x2, y2] = pointAt(to)
  return `M ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 0 1 ${x2} ${y2}`
}

function buildSegments(steps) {
  const total = steps.length
  const done = steps.filter((step) => step.done).length
  const current = steps.some((step) => step.current) ? 1 : 0
  const parts = [
    { kind: 'done', size: done },
    { kind: 'current', size: current },
    { kind: 'pending', size: total - done - current },
  ].filter((part) => part.size > 0)

  let start = 0
  return parts.map((part) => {
    const end = start + part.size / total
    const segment = {
      kind: part.kind,
      from: start === 0 ? 0 : start + JOINT_PAD,
      to: end === 1 ? 1 : end - JOINT_PAD,
    }
    start = end
    return segment
  })
}

function LegendItem({ marker, label }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {marker}
      {label}
    </span>
  )
}

export function HalfGauge({ steps }) {
  const id = useId().replace(/:/g, '')
  const done = steps.filter((step) => step.done).length
  const segments = buildSegments(steps)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-[260px]">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full"
          role="img"
          aria-label={`${done} dari ${steps.length} tahap selesai`}
        >
          <defs>
            <linearGradient
              id={`${id}-done`}
              gradientUnits="userSpaceOnUse"
              x1={CENTER_X - RADIUS}
              x2={CENTER_X + RADIUS}
            >
              <stop offset="0%" stopColor="var(--color-brand-900)" />
              <stop offset="100%" stopColor="var(--color-brand-600)" />
            </linearGradient>
            <pattern
              id={`${id}-hatch`}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="7" height="7" fill="var(--color-shell)" />
              <rect width="1.5" height="7" fill="var(--color-brand-300)" />
            </pattern>
          </defs>
          {segments.map((segment) => (
            <g key={segment.kind} fill="none" strokeLinecap="round">
              {segment.kind === 'pending' && (
                <path
                  d={arcPath(segment.from, segment.to)}
                  stroke="var(--color-brand-200)"
                  strokeWidth={STROKE + 2}
                />
              )}
              <path
                d={arcPath(segment.from, segment.to)}
                strokeWidth={STROKE}
                stroke={
                  {
                    done: `url(#${id}-done)`,
                    current: 'var(--color-brand-400)',
                    pending: `url(#${id}-hatch)`,
                  }[segment.kind]
                }
              />
            </g>
          ))}
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span
            data-testid="dashboard-progress"
            className="num text-display font-semibold text-ink"
          >
            {done}/{steps.length}
          </span>
          <span className="text-caption font-medium text-muted-foreground">tahap selesai</span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-caption text-muted-foreground">
        <LegendItem
          label="Selesai"
          marker={<span aria-hidden="true" className="size-2 rounded-full bg-brand-800" />}
        />
        <LegendItem
          label="Sedang dikerjakan"
          marker={<span aria-hidden="true" className="size-2 rounded-full bg-brand-400" />}
        />
        <LegendItem
          label="Belum"
          marker={
            <span
              aria-hidden="true"
              className="size-3 rounded-[4px] border border-brand-200 bg-hatch"
            />
          }
        />
      </div>
    </div>
  )
}
