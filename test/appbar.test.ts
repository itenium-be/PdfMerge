import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { App } from '../src/ui/App'

describe('app bar', () => {
  const html = renderToStaticMarkup(createElement(App))

  it.each(['Undo', 'Redo', 'Add files', 'Clear'])('shows an icon next to the "%s" label', label => {
    expect(html).toMatch(new RegExp(`<button[^>]*><svg[^>]*aria-hidden="true"(?:(?!</button>).)*</svg> ?${label}</button>`))
  })
})
