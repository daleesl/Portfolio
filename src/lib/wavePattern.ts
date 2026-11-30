// wave movement ported from the React Bits Dither shader, same settings at double speed
const waveSpeed = 0.1
const waveFrequency = 3
const waveAmplitude = 0.3
const octaves = 4

// fixed seed shuffle so the field looks the same on every visit
const permutation = (() => {
  const values = Array.from({ length: 256 }, (_, index) => index)
  let seed = 7
  for (let i = values.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647
    const swap = seed % (i + 1)
    ;[values[i], values[swap]] = [values[swap], values[i]]
  }
  return [...values, ...values]
})()

const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const gradient = (hash: number, x: number, y: number) => ((hash & 1) === 0 ? x : -x) + ((hash & 2) === 0 ? y : -y)

// 2D Perlin noise, roughly -1 to 1
function noise(x: number, y: number) {
  const left = Math.floor(x)
  const top = Math.floor(y)
  const fx = x - left
  const fy = y - top
  const a = permutation[left & 255] + (top & 255)
  const b = permutation[(left + 1) & 255] + (top & 255)
  const u = fade(fx)

  return mix(
    mix(gradient(permutation[a], fx, fy), gradient(permutation[b], fx - 1, fy), u),
    mix(gradient(permutation[a + 1], fx, fy - 1), gradient(permutation[b + 1], fx - 1, fy - 1), u),
    fade(fy),
  )
}

function layered(x: number, y: number) {
  let value = 0
  let amplitude = 1
  for (let i = 0; i < octaves; i++) {
    value += amplitude * Math.abs(noise(x, y))
    x *= waveFrequency
    y *= waveFrequency
    amplitude *= waveAmplitude
  }
  return value
}

// noise folded into itself, which gives the slow liquid drift
export function wavePattern(x: number, y: number, seconds: number) {
  const drift = seconds * waveSpeed
  const warp = layered(x - drift, y - drift)
  return layered(x + warp, y + warp)
}
