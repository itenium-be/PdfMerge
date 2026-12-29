import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { DownloadButton } from '../src/ui/DownloadButton'

it('shows an icon next to the "Download PDF" label', () => {
  const html = renderToStaticMarkup(createElement(DownloadButton, { onClick: () => {}, disabled: false }))
  expect(html).toMatch(/<button[^>]*><svg[^>]*aria-hidden="true".*<\/svg> ?<span class="label">Download PDF<\/span><\/button>/)
})
