import { useEffect, useRef } from 'react'
import { wavePattern } from '@/lib/wavePattern'
import { pushDots, settleDot, waterDot, type WaterDot } from '@/lib/waterPush'

const gap = 7
const dotSize = 1.4
const edgeFade = 80
// dark dots on white look fainter, so light mode gets more weight
const lightAlpha = 1.9
const lightSize = 2
// wave size in px, and the pattern values that map to dim and fully lit
const waveSize = 240
const waveFloor = 0.1
const waveCeiling = 0.65

// Dot field with a slow moving shine; the cursor parts the dots like water. Fills its positioned parent.
export default function WaterDots({ darkMode }: { darkMode: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const area = canvas?.parentElement
    const context = canvas?.getContext('2d')
    if (!canvas || !area || !context) return

    const color = darkMode ? '#ffffff' : '#0f172a'
    const strength = darkMode ? 1 : lightAlpha
    const size = darkMode ? dotSize : lightSize
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let dots: WaterDot[] = []
    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    let pointer: { x: number; y: number } | null = null

    const draw = (now: number) => {
      frame = 0
      const seconds = reducedMotion.matches ? 0 : now / 1000
      context.clearRect(0, 0, width, height)
      context.fillStyle = color

      for (const dot of dots) {
        settleDot(dot)

        const wave = wavePattern(dot.x / waveSize, dot.y / waveSize, seconds)
        const shine = Math.max(0, Math.min(1, (wave - waveFloor) / (waveCeiling - waveFloor))) ** 2
        const edge = Math.max(0, Math.min(1, Math.min(dot.x, width - dot.x, dot.y * 2, (height - dot.y) * 2) / edgeFade))
        const moved = Math.min(0.5, Math.hypot(dot.dx, dot.dy) / 24)

        context.globalAlpha = Math.min(1, (0.03 + shine * 1.1 + moved) * edge * strength)
        context.fillRect(dot.x + dot.dx - size / 2, dot.y + dot.dy - size / 2, size, size)
      }

      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(draw)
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

      dots = []
      for (let y = gap / 2; y < height; y += gap) {
        for (let x = gap / 2; x < width; x += gap) dots.push(waterDot(x, y))
      }
      wake()
    }

    const push = (event: PointerEvent) => {
      if (reducedMotion.matches) return

      const box = canvas.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      if (pointer) pushDots(dots, x, y, x - pointer.x, y - pointer.y)
      pointer = { x, y }
    }

    const forgetPointer = () => {
      pointer = null
    }

    const sizeWatcher = new ResizeObserver(resize)
    // no point animating while scrolled out of view
    const viewWatcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })

    sizeWatcher.observe(canvas)
    viewWatcher.observe(canvas)
    area.addEventListener('pointermove', push)
    area.addEventListener('pointerleave', forgetPointer)
    reducedMotion.addEventListener('change', wake)

    return () => {
      cancelAnimationFrame(frame)
      sizeWatcher.disconnect()
      viewWatcher.disconnect()
      area.removeEventListener('pointermove', push)
      area.removeEventListener('pointerleave', forgetPointer)
      reducedMotion.removeEventListener('change', wake)
    }
  }, [darkMode])

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />
}
