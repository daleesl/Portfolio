import { useEffect, useRef, useState } from 'react'
import DotScreen from '@/components/DotScreen'
import { processSteps } from '@/data/process'
import { scrollToY } from '@/lib/smoothScroll'
import { container, eyebrow } from '@/lib/ui'

const total = processSteps.length
// scroll distance per step, in screen heights
const scrollPerStep = 0.33
const navHeight = 64
// only pin where the whole section fits on screen, phones need less height
const pinQuery =
  '(max-width: 767px) and (min-height: 560px) and (prefers-reduced-motion: no-preference), (min-width: 768px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)'

const pad = (value: number) => String(value).padStart(2, '0')

// how far the page scrolls while the section stays pinned
const pinRange = (track: HTMLElement) => track.offsetHeight - (track.firstElementChild as HTMLElement).offsetHeight

export default function HowIWork({ darkMode }: { darkMode: boolean }) {
  const [active, setActive] = useState(0)
  const [pinned, setPinned] = useState(() => window.matchMedia(pinQuery).matches)
  const trackRef = useRef<HTMLDivElement>(null)
  const step = processSteps[active]

  useEffect(() => {
    const query = window.matchMedia(pinQuery)
    const update = () => setPinned(query.matches)

    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  // while pinned, how far you've scrolled picks the step
  useEffect(() => {
    if (!pinned) return

    const update = () => {
      const track = trackRef.current
      if (!track) return

      const progress = (navHeight - track.getBoundingClientRect().top) / pinRange(track)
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

    const start = track.getBoundingClientRect().top + window.scrollY - navHeight
    // aim for the middle of that step's stretch
    scrollToY(start + ((index + 0.5) / total) * pinRange(track))
  }

  return (
    <section
      className={`${container} border-t border-slate-200 dark:border-neutral-800 ${pinned ? '' : 'py-20 md:py-24'}`}
      id="process"
      aria-labelledby="process-title"
    >
      <div ref={trackRef} style={pinned ? { height: `calc(100svh - ${navHeight}px + ${total * scrollPerStep * 100}svh)` } : undefined}>
        <div className={pinned ? 'sticky top-16 flex h-[calc(100svh-4rem)] flex-col justify-center' : ''}>
          <div className="mb-5 md:mb-9">
            <p className={eyebrow}>Process</p>
            <h2 className="mt-3 font-pixel text-3xl font-normal lowercase md:text-[38px]" id="process-title">
              How I work.
            </h2>
          </div>

          <div className="grid items-center gap-5 md:grid-cols-[2fr_3fr] md:gap-10">
            <div className="order-2 min-h-32 md:order-none md:min-h-64">
              <p className="hidden font-pixel text-6xl leading-none text-slate-300 md:block dark:text-neutral-700" aria-hidden="true">
                {pad(active + 1)}
              </p>
              <p className={`${eyebrow} md:mt-3.5`}>
                Step {pad(active + 1)} / {pad(total)}
              </p>
              <h3 className="mt-2 text-2xl font-semibold md:mt-4 md:text-3xl">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.65] md:mt-4 md:text-base md:leading-[1.8] text-slate-600 dark:text-neutral-400">{step.text}</p>
              <p className="mt-4 hidden font-mono text-[13px] md:block text-slate-700 dark:text-neutral-300">
                <span className="text-slate-400 dark:text-neutral-500">$</span> {step.command}
                <span className="terminal-cursor ml-1.5 inline-block h-3.5 w-2 bg-current align-[-2px]" aria-hidden="true" />
              </p>
            </div>

            <div className="order-1 rounded-2xl border border-slate-200 bg-slate-50 px-2.5 pb-2.5 md:order-none md:[transform:perspective(1600px)_rotateY(-13deg)_rotateX(3deg)] dark:border-neutral-800 dark:bg-[#0a0a0a]">
              <div className="flex items-center gap-1.5 px-1.5 py-3 font-mono text-[11px] text-slate-500 dark:text-neutral-400">
                {[0, 1, 2].map((dot) => (
                  <span className="size-[9px] rounded-full bg-slate-300 dark:bg-neutral-700" aria-hidden="true" key={dot} />
                ))}
                <span className="ml-2 lowercase">&gt; {step.title}</span>
                <span className="ml-auto">
                  {pad(active + 1)} / {pad(total)}
                </span>
              </div>
              <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-white dark:bg-black">
                <DotScreen step={active} darkMode={darkMode} />
              </div>
            </div>
          </div>

          <div className="mt-4 md:mt-12">
            <div className="relative">
              <div className="absolute inset-x-[5px] top-[5px] border-t border-dashed border-slate-300 dark:border-neutral-700" />
              <div
                className="absolute top-[5px] left-[5px] h-px bg-slate-950 transition-[width] duration-500 dark:bg-white"
                style={{ width: `calc((100% - 11px) * ${active / (total - 1)})` }}
              />
              {/* middle steps sit centred on their dot, the first and last hug the edges */}
              <ol className="relative h-11 md:h-13">
                {processSteps.map((item, index) => (
                  <li
                    className={`absolute top-0 ${index === 0 ? '' : index === total - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
                    style={{
                      left: `calc((100% - 11px) * ${index / (total - 1)} + ${index === 0 ? 0 : index === total - 1 ? 11 : 5.5}px)`,
                    }}
                    key={item.title}
                  >
                    <button
                      className={`flex min-h-11 min-w-10 flex-col gap-2 whitespace-nowrap md:min-h-13 md:gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${index === 0 ? 'items-start' : index === total - 1 ? 'items-end' : 'items-center'}`}
                      type="button"
                      onClick={() => showStep(index)}
                      aria-current={index === active ? 'step' : undefined}
                    >
                      <span
                        className={`size-[11px] rounded-full border ${index <= active ? 'border-slate-950 bg-slate-950 dark:border-white dark:bg-white' : 'border-slate-400 bg-white dark:border-neutral-600 dark:bg-black'}`}
                        aria-hidden="true"
                      />
                      <span className={`text-sm ${index === active ? 'text-slate-950 dark:text-white' : 'text-slate-500 dark:text-neutral-400'}`}>
                        <span className="text-xs md:mr-1.5 md:text-slate-400 md:dark:text-neutral-500">{pad(index + 1)}</span>
                        <span className="sr-only md:not-sr-only">{item.title}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
