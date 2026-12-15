import type { Mermaid } from 'mermaid'

export const mermaidLanguage = 'mermaid'

let mermaidPromise: Promise<Mermaid> | null = null
let renderQueue: Promise<unknown> = Promise.resolve()
let renderCount = 0

function loadMermaid(): Promise<Mermaid> {
  // mermaid is large, only load it once a diagram needs to be rendered
  mermaidPromise ??= import('mermaid').then(
    ({ default: mermaid }) => mermaid,
    (error) => {
      // allow a retry after e.g. a network failure
      mermaidPromise = null
      throw error
    }
  )
  return mermaidPromise
}

/**
 * Renders mermaid code to an SVG string. Throws on syntax errors.
 */
export function renderMermaid(
  code: string,
  { dark = false }: { dark?: boolean } = {}
): Promise<string> {
  const id = `mermaid-diagram-${++renderCount}`

  // the config is global, so renders must not interleave with another theme
  const result = renderQueue.then(async (): Promise<string> => {
    const mermaid = await loadMermaid()
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      // labels as svg text instead of html, less html for a sanitizer to miss
      htmlLabels: false,
      // added to mermaid's defaults, keeps diagrams from re-enabling html labels
      secure: ['htmlLabels'],
      // the default elk layout adds ~450 KB (gzipped), dagre ~30 KB
      layout: 'dagre',
      theme: dark ? 'dark' : 'default'
    })
    const { svg } = await mermaid.render(id, code)
    return svg
  })
  renderQueue = result.catch((): null => null)

  return result
}
