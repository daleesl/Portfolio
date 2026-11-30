import { useEffect, useRef } from 'react'
import { drawingHeight, drawingMask, drawingWidth } from '@/lib/processDrawings'
import { pushDots, settleDot, waterDot, type WaterDot } from '@/lib/waterPush'

// phones have no hover, so small screens draw a bit stronger
const smallWidth = 500
const smallBoost = 1.7
const gap = 6
// dark dots on white look fainter, so light mode gets more weight
const lightAlpha = 2.4
const lightSize = 1.3
const appearMs = 900
// the hover wave: speed in drawing units per second, half width, and loop length
const waveSpeed = 150
const waveReach = 90
const waveLoop = 600

type Cell = WaterDot & { on: boolean; near: boolean; echo: boolean; grain: number; column: number; row: number }

// Dot picture of the current step; on hover a wave of light catches patches of it. Fills its positioned parent.
export default function DotScreen({ step, darkMode }: { step: number; darkMode: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const color = darkMode ? '#ffffff' : '#0f172a'
    const strength = darkMode ? 1 : lightAlpha
    const scale = darkMode ? 1 : lightSize
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const lit = drawingMask(step)
    const startedAt = performance.now()
    let cells: Cell[] = []
    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    let glow = 0
    let pointer: { x: number; y: number } | null = null

    const draw = (now: number) => {
      frame = 0
      const still = reducedMotion.matches
      const appear = still ? 1 : Math.min(1, (now - startedAt) / appearMs)
      glow += ((pointer && !still ? 1 : 0) - glow) * 0.08
      const front = (((now / 1000) * waveSpeed) % waveLoop) - waveReach

      context.clearRect(0, 0, width, height)
      context.fillStyle = color

      for (const cell of cells) {
        const sweep = Math.max(0, Math.min(1, appear * 2 - cell.x / width))
        let flow = 0
        if ((cell.on || cell.near) && glow > 0.01) {
          const along = cell.column + cell.row * 0.5 + Math.sin(cell.row / 40 + now / 600) * 14
          const away = Math.abs(along - front)
          const wave = away < waveReach ? Math.cos(((away / waveReach) * Math.PI) / 2) ** 2 : 0
          // shifting patches, so only parts of the drawing catch the light
          const patch = Math.max(0, Math.sin(cell.column / 19 + now / 800) * Math.sin(cell.row / 15 - now / 1000))
          flow = wave * Math.min(1, patch * 1.8) * glow
        }

        let alpha = 0.07
        let size = 1
        if (cell.on) {
          alpha = Math.min(1, 0.1 + sweep * (0.16 + 0.26 * cell.grain + 0.75 * flow))
          size = 1.2 + sweep * (0.2 + 0.4 * cell.grain + 1.2 * flow)
        } else if (cell.near) {
          alpha = 0.09 + sweep * 0.05
          size = 1.2
        } else if (cell.echo) {
          alpha = 0.09 + sweep * 0.1
          size = 1.2
        }

        settleDot(cell)
        context.globalAlpha = Math.min(1, alpha * strength * (width < smallWidth ? smallBoost : 1))
        size *= scale
        context.fillRect(cell.x + cell.dx - size / 2, cell.y + cell.dy - size / 2, size, size)
      }

      if (visible && !still) frame = requestAnimationFrame(draw)
    }

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const resize = () => {
      const ratio = window.devicePixelRatio || 1
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      cells = []
      for (let y = gap - 2; y < height; y += gap) {
        for (let x = gap - 2; x < width; x += gap) {
          const column = (x / width) * drawingWidth
          const row = (y / height) * drawingHeight
          const on = lit(column, row)
          cells.push({
            ...waterDot(x, y),
            column,
            row,
            on,
            near: !on && (lit(column - 6, row) || lit(column + 6, row) || lit(column, row - 6) || lit(column, row + 6)),
            // faint offset copy that gives the drawing some depth
            echo: !on && lit(column + 16, row + 12),
            grain: Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1,
          })
        }
      }
      wake()
    }

    // offsetX stays correct on the tilted screen
    const push = (event: PointerEvent) => {
      const next = { x: event.offsetX, y: event.offsetY }
      if (pointer && !reducedMotion.matches) pushDots(cells, next.x, next.y, next.x - pointer.x, next.y - pointer.y)
      pointer = next
      wake()
    }

    const forgetPointer = () => {
      pointer = null
    }

    const sizeWatcher = new ResizeObserver(resize)
    const viewWatcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })

    sizeWatcher.observe(canvas)
    viewWatcher.observe(canvas)
    canvas.addEventListener('pointermove', push)
    canvas.addEventListener('pointerleave', forgetPointer)
    reducedMotion.addEventListener('change', wake)

    return () => {
      cancelAnimationFrame(frame)
      sizeWatcher.disconnect()
      viewWatcher.disconnect()
      canvas.removeEventListener('pointermove', push)
      canvas.removeEventListener('pointerleave', forgetPointer)
      reducedMotion.removeEventListener('change', wake)
    }
  }, [step, darkMode])

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />
}
