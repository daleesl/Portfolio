const durationMs = 1500
const pixel = 6
const frames = 36
// height of the scattered edge, as a share of the screen
const scatter = 0.14
// above 1 starts slow and speeds up
const acceleration = 1.8
// the first visit gets going sooner than a theme toggle
const introAcceleration = 1.25

let running = false

// the area uncovered at each frame, as svg path data falling from the top
function pixelFrames(width: number, height: number, curve: number) {
  const columns = Math.ceil(width / pixel)
  const rows = Math.ceil(height / pixel)
  const noise = Float32Array.from({ length: columns * rows }, () => Math.random() * scatter)

  return Array.from({ length: frames }, (_, index) => {
    const front = (index / (frames - 1)) ** curve * (1 + scatter)
    const solid = Math.max(0, Math.floor((front - scatter) * rows))
    let path = solid ? `M0 0H${width}V${solid * pixel}H0Z` : 'M0 0Z'

    for (let row = solid; row < Math.min(rows, Math.ceil(front * rows)); row++) {
      let start = -1
      // neighbouring pixels join into one rectangle to keep the path short
      for (let column = 0; column <= columns; column++) {
        const on = column < columns && row / rows + noise[row * columns + column] <= front
        if (on && start < 0) start = column
        if (!on && start >= 0) {
          const run = (column - start) * pixel
          path += `M${start * pixel} ${row * pixel}h${run}v${pixel}h${-run}Z`
          start = -1
        }
      }
    }

    return path
  })
}

export const canPixelTransition = () =>
  'startViewTransition' in document && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

// remembers the intro for this visit, so reloading doesn't replay it (index.html reads it too)
const introKey = 'dale-intro-seen'

// Pixels away the black cover index.html puts over a first visit.
export function playIntro() {
  const cover = document.getElementById('intro-cover')
  if (!cover || cover.dataset.playing) return

  cover.dataset.playing = 'yes'
  try {
    window.sessionStorage.setItem(introKey, 'yes')
  } catch {
    // storage can be blocked; the intro just plays again next load
  }

  const width = window.innerWidth
  const height = window.innerHeight
  // evenodd turns the uncovered pixels into holes in the black sheet
  const holes = pixelFrames(width, height, introAcceleration).map(
    (path) => `path(evenodd, "M0 0H${width}V${height}H0Z${path}")`,
  )

  cover
    .animate({ clipPath: holes }, { duration: durationMs, fill: 'forwards' })
    .finished.finally(() => cover.remove())
}

// Applies a page change and reveals it pixel by pixel from the top, with the old page still showing below.
export function pixelTransition(apply: () => void) {
  if (running) return
  if (!canPixelTransition()) {
    apply()
    return
  }

  running = true
  const transition = document.startViewTransition(apply)

  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: pixelFrames(window.innerWidth, window.innerHeight, acceleration).map((path) => `path("${path}")`) },
        { duration: durationMs, fill: 'forwards', pseudoElement: '::view-transition-new(root)' },
      )
    })
    // skipped when the tab is hidden; the change itself is already applied
    .catch(() => {})

  transition.finished.finally(() => {
    running = false
  })
}
