import { describeJudgement } from '@/lib/judgement'

export function JudgementPanel({ judgements }) {
  return (
    <aside className="flex max-h-[520px] flex-col rounded-table bg-panel p-4">
      <h4 className="mb-2 text-small font-semibold text-ink">Arti penilaian</h4>
      <ul className="grid gap-0 overflow-y-auto pr-1">
        {judgements.map(({ key, label, rowText, colText }) => (
          <li key={key} className="border-b py-2 text-sm text-body last:border-b-0">
            {describeJudgement(label, rowText, colText)}
          </li>
        ))}
      </ul>
    </aside>
  )
}
