const reach = 70
const maxPush = 16

// x, y are home, dx, dy the current offset, tx, ty where the cursor pushed it
export type WaterDot = { x: number; y: number; dx: number; dy: number; tx: number; ty: number }

export const waterDot = (x: number, y: number): WaterDot => ({ x, y, dx: 0, dy: 0, tx: 0, ty: 0 })

const clampPush = (value: number) => Math.max(-maxPush, Math.min(maxPush, value))

// nudges dots near the cursor along its movement and away from it
export function pushDots(dots: WaterDot[], x: number, y: number, stepX: number, stepY: number) {
  const force = Math.min(30, Math.hypot(stepX, stepY))

  for (const dot of dots) {
    const awayX = dot.x - x
    const awayY = dot.y - y
    const distance = Math.hypot(awayX, awayY)
    if (distance > reach || distance === 0) continue

    const pull = (1 - distance / reach) ** 2
    dot.tx = clampPush(dot.tx + stepX * pull * 0.5 + (awayX / distance) * pull * force * 0.35)
    dot.ty = clampPush(dot.ty + stepY * pull * 0.5 + (awayY / distance) * pull * force * 0.35)
  }
}

// eases out and back without overshooting, so nothing bounces
export function settleDot(dot: WaterDot) {
  dot.tx *= 0.95
  dot.ty *= 0.95
  dot.dx += (dot.tx - dot.dx) * 0.16
  dot.dy += (dot.ty - dot.dy) * 0.16
}
