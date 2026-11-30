export const drawingWidth = 320
export const drawingHeight = 200

type Pen = CanvasRenderingContext2D

function path(pen: Pen, ...points: [number, number][]) {
  pen.beginPath()
  points.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)))
  pen.stroke()
}

function ring(pen: Pen, x: number, y: number, radius: number, from = 0, to = Math.PI * 2) {
  pen.beginPath()
  pen.arc(x, y, radius, from, to)
  pen.stroke()
}

// one line drawing per step, in the same order as data/process.ts
const drawings: ((pen: Pen) => void)[] = [
  // understand: a page and a magnifying glass
  (pen) => {
    pen.strokeRect(70, 40, 110, 125)
    for (const y of [70, 95, 120]) path(pen, [90, y], [160, y])
    ring(pen, 215, 115, 40)
    path(pen, [244, 144], [275, 175])
  },
  // plan: a breakdown chart
  (pen) => {
    pen.strokeRect(125, 30, 70, 40)
    for (const x of [45, 125, 205]) pen.strokeRect(x, 130, 70, 40)
    path(pen, [160, 70], [160, 130])
    path(pen, [80, 130], [80, 100], [240, 100], [240, 130])
  },
  // design: a screen and a pencil
  (pen) => {
    pen.strokeRect(55, 30, 90, 140)
    path(pen, [70, 55], [130, 55])
    pen.strokeRect(72, 75, 56, 40)
    path(pen, [70, 140], [130, 140])
    path(pen, [180, 165], [190, 130], [255, 50], [280, 70], [215, 150], [180, 165])
  },
  // build: a crane stacking blocks
  (pen) => {
    pen.lineWidth = 5
    path(pen, [40, 28], [285, 28])
    path(pen, [225, 28], [225, 180])
    path(pen, [185, 28], [225, 62])
    pen.fillRect(262, 16, 28, 24)
    path(pen, [95, 28], [95, 70])
    pen.strokeRect(72, 70, 46, 30)
    pen.strokeRect(40, 150, 144, 30)
    for (const x of [88, 136]) path(pen, [x, 150], [x, 180])
    pen.strokeRect(112, 120, 48, 30)
    path(pen, [30, 182], [290, 182])
  },
  // test: a checklist with a passed badge
  (pen) => {
    pen.strokeRect(60, 35, 160, 130)
    for (const y of [65, 100, 135]) {
      pen.fillRect(80, y - 8, 16, 16)
      path(pen, [110, y], [195, y])
    }
    // black disc so the badge covers the list behind it
    pen.fillStyle = '#000'
    pen.beginPath()
    pen.arc(225, 145, 38, 0, Math.PI * 2)
    pen.fill()
    pen.stroke()
    path(pen, [208, 145], [221, 158], [245, 132])
  },
  // deploy: a rocket
  (pen) => {
    path(pen, [160, 25], [190, 70], [190, 135], [130, 135], [130, 70], [160, 25])
    ring(pen, 160, 80, 13)
    path(pen, [130, 105], [102, 150], [130, 140])
    path(pen, [190, 105], [218, 150], [190, 140])
    for (const x of [145, 160, 175]) path(pen, [x, 150], [x, 180])
  },
  // improve: a feedback loop
  (pen) => {
    ring(pen, 160, 100, 62, Math.PI * 1.15, Math.PI * 1.9)
    ring(pen, 160, 100, 62, Math.PI * 0.15, Math.PI * 0.9)
    path(pen, [196, 42], [213, 66], [184, 70])
    path(pen, [124, 158], [107, 134], [136, 130])
  },
]

// returns a test for "is this spot part of the drawing", in drawing coordinates
export function drawingMask(step: number) {
  const canvas = document.createElement('canvas')
  canvas.width = drawingWidth
  canvas.height = drawingHeight
  const pen = canvas.getContext('2d', { willReadFrequently: true })
  if (!pen) return () => false

  pen.strokeStyle = '#fff'
  pen.fillStyle = '#fff'
  pen.lineWidth = 6
  drawings[step]?.(pen)
  const { data } = pen.getImageData(0, 0, drawingWidth, drawingHeight)

  return (x: number, y: number) => {
    const column = Math.floor(x)
    const row = Math.floor(y)
    if (column < 0 || column >= drawingWidth || row < 0 || row >= drawingHeight) return false
    return data[(row * drawingWidth + column) * 4] > 120
  }
}
