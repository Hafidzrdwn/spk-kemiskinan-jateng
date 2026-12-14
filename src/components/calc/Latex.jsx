import katex from 'katex'
import 'katex/dist/katex.min.css'
import { useMemo } from 'react'

export function Latex({ latex, display = false, className }) {
  const html = useMemo(
    () => katex.renderToString(latex, { displayMode: display, throwOnError: false }),
    [latex, display],
  )
  const Tag = display ? 'div' : 'span'
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
