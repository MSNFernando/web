import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderMermaid } from '../../../../src/editor/helpers/mermaid'

const { initialize, render } = vi.hoisted(() => ({ initialize: vi.fn(), render: vi.fn() }))
vi.mock('mermaid', () => ({ default: { initialize, render } }))

describe('renderMermaid', () => {
  beforeEach(() => {
    initialize.mockReset()
    render.mockReset()
    render.mockImplementation((id: string) => Promise.resolve({ svg: `<svg id="${id}"></svg>` }))
  })

  it('renders in strict security mode without error diagrams', async () => {
    await renderMermaid('pie')

    expect(initialize).toHaveBeenCalledWith(
      expect.objectContaining({
        startOnLoad: false,
        securityLevel: 'strict',
        suppressErrorRendering: true,
        layout: 'dagre',
        theme: 'default'
      })
    )
    expect(render).toHaveBeenCalledWith(expect.any(String), 'pie')
  })

  it('renders labels as svg text and keeps diagrams from re-enabling html labels', async () => {
    await renderMermaid('pie')

    expect(initialize).toHaveBeenCalledWith(
      expect.objectContaining({ htmlLabels: false, secure: ['htmlLabels'] })
    )
  })

  it('uses the dark theme on request', async () => {
    await renderMermaid('pie', { dark: true })

    expect(initialize).toHaveBeenCalledWith(expect.objectContaining({ theme: 'dark' }))
  })

  it('gives every diagram its own id', async () => {
    const [first, second] = await Promise.all([renderMermaid('pie'), renderMermaid('pie')])

    expect(first).not.toBe(second)
  })

  it('renders one diagram after the other, each with its own theme', async () => {
    const calls: string[] = []
    initialize.mockImplementation(({ theme }) => calls.push(`initialize ${theme}`))
    render.mockImplementation(async (_id: string, code: string) => {
      calls.push(`render ${code}`)
      await Promise.resolve()
      return { svg: '' }
    })

    await Promise.all([renderMermaid('a', { dark: true }), renderMermaid('b')])

    expect(calls).toEqual(['initialize dark', 'render a', 'initialize default', 'render b'])
  })

  it('rejects on syntax errors without blocking later renders', async () => {
    render.mockRejectedValueOnce(new Error('Parse error'))

    await expect(renderMermaid('oops')).rejects.toThrow('Parse error')
    await expect(renderMermaid('pie')).resolves.toContain('<svg')
  })
})

describe('renderMermaid loading', () => {
  afterEach(() => {
    vi.doUnmock('mermaid')
    vi.resetModules()
  })

  it('loads mermaid again after a failed import', async () => {
    let fail = true
    vi.resetModules()
    vi.doMock('mermaid', () => {
      if (fail) {
        throw new Error('network error')
      }
      return {
        default: { initialize: vi.fn(), render: () => Promise.resolve({ svg: '<svg></svg>' }) }
      }
    })
    const { renderMermaid: render } = await import('../../../../src/editor/helpers/mermaid')

    await expect(render('pie')).rejects.toThrow()
    fail = false
    await expect(render('pie')).resolves.toBe('<svg></svg>')
  })
})
