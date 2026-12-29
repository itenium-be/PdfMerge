import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { App } from '../src/ui/App'

describe('app bar', () => {
  const html = renderToStaticMarkup(createElement(App))

  it.each(['Undo', 'Redo', 'Add files', 'Clear'])('shows an icon next to the "%s" label', label => {
    expect(html).toMatch(new RegExp(`<button[^>]*><svg[^>]*aria-hidden="true"(?:(?!</button>).)*</svg> ?(?:<span class="label">)?${label}(?:</span>)?</button>`))
  })

  it('joins undo and redo into one group', () => {
    const group = html.match(/<div class="btn-pair" role="group" aria-label="History">(.*?)<\/div>/)?.[1] ?? ''
    const labels = [...group.matchAll(/<button.*?<\/svg> ?(?:<span class="label">)?([^<]*)(?:<\/span>)?<\/button>/g)].map(m => m[1])
    expect(labels).toEqual(['Undo', 'Redo'])
  })
})
