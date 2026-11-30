const fs = require('fs')

function rewrite(file, changes) {
  let code = fs.readFileSync(file, 'utf8')
  const eol = code.includes('\r\n') ? '\r\n' : '\n'
  code = code.replace(/\r\n/g, '\n')
  for (const [from, to] of changes) {
    const found = typeof from === 'string' ? code.includes(from) : from.test(code)
    if (!found) throw new Error(file + ' not found: ' + from)
    code = code.replace(from, () => to)
  }
  fs.writeFileSync(file, code.replace(/\n/g, eol))
}

rewrite('src/App.tsx', [['min-h-screen overflow-hidden ', 'min-h-screen overflow-x-clip ']])

rewrite('src/lib/smoothScroll.ts', [
  ['export function scrollToTop() {', `// glide to a page height, for scroll-driven sections
export function scrollToY(top: number) {
  if (!lenis) {
    window.scrollTo({ top, behavior: 'smooth' })
    return
  }
  lenis.resize()
  lenis.scrollTo(top)
}

export function scrollToTop() {`],
])

rewrite('src/sections/HowIWork.tsx', [
  ["import { useEffect, useState } from 'react'", "import { useEffect, useRef, useState } from 'react'"],
  ["import AnimatedContent from '@/components/AnimatedContent'\n", ''],
  ["import { processSteps } from '@/data/process'\n", "import { processSteps } from '@/data/process'\nimport { scrollToY } from '@/lib/smoothScroll'\n"],
  ['const advanceMs = 5000\n', `// scroll distance per step, in screen heights
const scrollPerStep = 0.33
const navHeight = 64
// only pin where the whole section fits on screen
const pinQuery = '(min-width: 768px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'
`],
  [/  const \[picked, setPicked\][\s\S]*?  \}, \[active, picked, hovered\]\)\n/, `  const [pinned, setPinned] = useState(() => window.matchMedia(pinQuery).matches)
  const trackRef = useRef<HTMLDivElement>(null)
  const step = processSteps[active]

  useEffect(() => {
    const query = window.matchMedia(pinQuery)
    const update = () => setPinned(query.matches)

    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  // while pinned, how far you've scrolled through the track picks the step
  useEffect(() => {
    if (!pinned) return

    const update = () => {
      const track = trackRef.current
      if (!track) return

      const range = track.offsetHeight - (window.innerHeight - navHeight)
      const progress = (navHeight - track.getBoundingClientRect().top) / range
      setActive(Math.max(0, Math.min(total - 1, Math.floor(progress * total))))
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pinned])

  const showStep = (index: number) => {
    const track = trackRef.current
    if (!pinned || !track) {
      setActive(index)
      return
    }

    const range = track.offsetHeight - (window.innerHeight - navHeight)
    const start = track.getBoundingClientRect().top + window.scrollY - navHeight
    // aim for the middle of that step's stretch
    scrollToY(start + ((index + 0.5) / total) * range)
  }
`],
  // the old declaration above is now inside the new block
  [`  const step = processSteps[active]\n\n  const [pinned`, '  const [pinned'],
  [/  return \(\n    <section className=\{section\} id="process"[\s\S]*?<div onPointerEnter=\{[^\n]*\n/, `  return (
    <section className={\`\${container} border-t border-slate-200 dark:border-neutral-800 \${pinned ? '' : 'py-20 md:py-24'}\`} id="process" aria-labelledby="process-title">
      <div
        ref={trackRef}
        style={pinned ? { height: \`calc(100vh - \${navHeight}px + \${total * scrollPerStep * 100}vh)\` } : undefined}
      >
        <div className={pinned ? 'sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-center' : ''}>
          <div className="mb-9">
            <p className={eyebrow}>Process</p>
            <h2 className="mt-3 font-pixel text-3xl font-normal lowercase md:text-[38px]" id="process-title">
              How I work.
            </h2>
          </div>

          <div>
`],
  [`                      onClick={() => {
                        setPicked(true)
                        setActive(index)
                      }}`, '                      onClick={() => showStep(index)}'],
  [/          <\/div>\n        <\/div>\n      <\/AnimatedContent>\n    <\/section>/, `          </div>
          </div>
        </div>
      </div>
    </section>`],
  ["import { eyebrow, section } from '@/lib/ui'", "import { container, eyebrow } from '@/lib/ui'"],
])
