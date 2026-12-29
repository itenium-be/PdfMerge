import { useCallback, useState } from 'react'
import type { Grid } from '../state/previewSize'

/** Measures the page grid. Every output's grid is equally wide, so the first one stands for all. */
export function useGrid() {
  const [grid, setGrid] = useState<Grid | null>(null)

  const canvasRef = useCallback((canvas: HTMLElement | null) => {
    if (!canvas) return
    const observer = new ResizeObserver(() => {
      const pgrid = canvas.querySelector('.pgrid')
      if (!pgrid) return
      const style = getComputedStyle(pgrid)
      const width = parseFloat(style.width) - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      const gap = parseFloat(style.columnGap)
      const scale = Number(style.getPropertyValue('--card-scale'))
      setGrid(old => (old?.width === width && old.gap === gap && old.scale === scale ? old : { width, gap, scale }))
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  return { grid, canvasRef }
}
