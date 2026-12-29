import type { getDocument as GetDocument } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { LoadedDoc } from './load'
import { oneAtATime } from './oneAtATime'

/* pdf.js is the heaviest thing here: it only loads once a page actually needs a thumbnail. */
let pdfjs: Promise<{ getDocument: typeof GetDocument }> | null = null
const library = () => {
  pdfjs ??= import('pdfjs-dist').then(mod => {
    mod.GlobalWorkerOptions.workerSrc = workerUrl
    return mod
  })
  return pdfjs
}

const documents = new Map<string, Awaited<ReturnType<typeof openTask>>>()
const thumbs = new Map<string, Promise<string>>()

/* Rendering every page of a long document at once freezes the tab for seconds. */
const enqueue = oneAtATime()

/* pdf.js takes ownership of the buffer it is handed, so it gets a copy of bytes pdf-lib still needs. */
const openTask = async (doc: LoadedDoc) => {
  const { getDocument } = await library()
  return getDocument({ data: doc.bytes.slice() })
}

const open = async (doc: LoadedDoc) => {
  let task = documents.get(doc.id)
  if (!task) {
    task = await openTask(doc)
    documents.set(doc.id, task)
  }
  return task.promise
}

/** Renders one page to a PNG URL, once per page and width for the lifetime of the tab. */
export function thumbnail(doc: LoadedDoc, pageNumber: number, width: number): Promise<string> {
  const key = doc.kind === 'pdf' ? `${doc.id}:${pageNumber}:${width}` : doc.id
  let pending = thumbs.get(key)
  if (!pending) {
    pending = doc.kind === 'pdf' ? enqueue(() => render(doc, pageNumber, width)) : asImage(doc)
    thumbs.set(key, pending)
  }
  return pending
}

/* An image source is already a picture: it needs a URL, not a renderer. */
const asImage = async (doc: LoadedDoc) =>
  URL.createObjectURL(new Blob([doc.bytes as BlobPart], { type: doc.kind === 'png' ? 'image/png' : 'image/jpeg' }))

async function render(doc: LoadedDoc, pageNumber: number, width: number): Promise<string> {
  const pdf = await open(doc)
  const page = await pdf.getPage(pageNumber)
  const scale = width / page.getViewport({ scale: 1 }).width
  const viewport = page.getViewport({ scale })
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  await page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport }).promise
  const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!png) throw new Error(`Page ${pageNumber} of ${doc.name} could not be drawn`)
  return URL.createObjectURL(png)
}
