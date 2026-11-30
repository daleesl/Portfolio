import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { techIcons } from '@/data/tools'
import { caseStudyHref, navigateTo } from '@/hooks/useProjectRoute'
import type { Project } from '@/types'

const slideMs = 400
const zoomMs = 450
const fadeMs = 250
const zoomScale = 2.4
// per step away from the front card
const spreadPercent = 61
const scaleStep = 0.1
const tiltDegrees = 12
const swipeMinPx = 40
const maxBadges = 4

const card = 'absolute top-2.5 left-1/2 flex h-[clamp(290px,78vw,338px)] w-[min(58vw,250px)] md:h-120 md:w-[360px] flex-col overflow-hidden rounded-[14px] border border-slate-200 bg-[radial-gradient(circle_at_50%_0%,var(--color-slate-100),var(--color-white)_65%)] px-3.5 pt-3 pb-3.5 md:px-[22px] md:pt-4 md:pb-[22px] text-slate-950 brightness-[calc(1_-_var(--depth)*0.05)] transition-[transform,filter,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950 motion-reduce:transition-none dark:border-neutral-800 dark:bg-[radial-gradient(circle_at_50%_0%,#1f1f1f,#050505_65%)] dark:text-neutral-100 dark:brightness-[calc(1_-_var(--depth)*0.35)] dark:focus-visible:outline-white'

// keeps your place when you come back from a case study
let lastActive = 0

// shortest way round the loop, so cards sit on both sides of the front one
function loopOffset(index: number, active: number, total: number) {
  const offset = (index - active + total) % total
  return offset > total / 2 ? offset - total : offset
}

function CardFace({ project }: { project: Project }) {
  const badges = project.tags.filter((tag) => techIcons[tag]).slice(0, maxBadges)

  return (
    <>
      <span className="-mx-0.5 mb-3 flex md:-mx-1.5 md:mb-5 items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-neutral-400">
        {[0, 1, 2].map((dot) => (
          <span className="size-[9px] rounded-full bg-slate-300 dark:bg-neutral-700" aria-hidden="true" key={dot} />
        ))}
        <span className="ml-2.5">&gt; {project.shortRole}</span>
      </span>

      <span className="flex justify-between gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-neutral-400">
        <span>{project.category}</span>
        <span>{project.year}</span>
      </span>

      <span className="mt-1.5 self-end font-pixel text-[40px] leading-none md:text-[72px] text-slate-200 dark:text-neutral-800" aria-hidden="true">
        {project.number}
      </span>

      <span className="mt-auto flex pl-2">
        {badges.map((tag) => {
          const Icon = techIcons[tag].icon

          return (
            <span
              className="-ml-[7px] grid size-7 md:size-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 dark:border-neutral-800 dark:bg-black dark:text-neutral-400"
              title={tag}
              key={tag}
            >
              <Icon size={16} aria-hidden="true" />
            </span>
          )
        })}
      </span>

      <h3 className="mt-3 text-xl leading-[1.1] md:mt-[22px] md:text-[29px]" id={`carousel-${project.slug}-title`}>{project.title}</h3>
      <p className="mt-2 line-clamp-3 text-xs leading-[1.55] md:mt-3.5 md:line-clamp-none md:text-sm md:leading-[1.6] text-slate-600 dark:text-neutral-400" id={`carousel-${project.slug}-summary`}>
        {project.summary}
      </p>
      <span className="mt-3 flex items-center gap-2 text-[9px] md:mt-7 md:text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500 dark:text-neutral-400">
        View project <ArrowUpRight size={12} aria-hidden="true" />
      </span>
    </>
  )
}

// looping coverflow: side cards come to the front, the front card zooms into its case study
export default function ProjectCarousel({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(lastActive)
  const [zooming, setZooming] = useState(false)
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const zoomTimerRef = useRef<number | undefined>(undefined)
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null)
  const swipedRef = useRef(false)
  const total = projects.length

  useEffect(() => {
    lastActive = active
  }, [active])

  useEffect(() => () => window.clearTimeout(zoomTimerRef.current), [])

  const show = (index: number) => {
    if (!zooming) setActive((index + total) % total)
  }

  const handleCardClick = (index: number, event: MouseEvent<HTMLAnchorElement>) => {
    // modified clicks stay with the browser, so "open in new tab" still works
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    if (index !== active || zooming) {
      event.preventDefault()
      show(index)
      return
    }

    // with reduced motion the site's own link handler opens the page right away
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    event.preventDefault()
    setZooming(true)
    zoomTimerRef.current = window.setTimeout(() => navigateTo(caseStudyHref(projects[index].slug)), zoomMs)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return

    event.preventDefault()
    const next = (active + (event.key === 'ArrowRight' ? 1 : -1) + total) % total
    show(next)
    // focus follows the front card, unless it's on a pagination dot
    if (cardRefs.current.includes(event.target as HTMLAnchorElement)) cardRefs.current[next]?.focus({ preventScroll: true })
  }

  const startSwipe = (event: PointerEvent) => {
    swipedRef.current = false
    swipeStartRef.current = event.pointerType === 'mouse' ? null : { x: event.clientX, y: event.clientY }
  }

  const endSwipe = (event: PointerEvent) => {
    const start = swipeStartRef.current
    swipeStartRef.current = null
    if (!start) return

    const moveX = event.clientX - start.x
    if (Math.abs(moveX) < swipeMinPx || Math.abs(moveX) < Math.abs(event.clientY - start.y)) return

    swipedRef.current = true
    show(active + (moveX < 0 ? 1 : -1))
  }

  // a swipe that ends on a card shouldn't also click it (keyboard clicks have detail 0)
  const blockSwipeClick = (event: MouseEvent) => {
    if (swipedRef.current && event.detail !== 0) event.preventDefault()
  }

  const cardStyle = (offset: number): CSSProperties => {
    const distance = Math.abs(offset)
    const isFront = offset === 0
    const style = {
      '--depth': distance,
      zIndex: total - distance,
      transform: `translateX(${offset * spreadPercent - 50}%) scale(${1 - distance * scaleStep}) rotateY(${offset * -tiltDegrees}deg)`,
      transitionDuration: `${slideMs}ms`,
    } as CSSProperties

    if (!zooming) return style
    if (!isFront) return { ...style, opacity: 0, transitionDuration: `${fadeMs}ms` }
    return { ...style, transform: `translateX(-50%) scale(${zoomScale})`, opacity: 0, transitionDuration: `${zoomMs}ms`, transitionTimingFunction: 'ease-in' }
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Project carousel" onKeyDown={handleKeyDown}>
      {/* breaks out of the container for the side cards, 8px short of the edges to clear the scrollbar */}
      <div
        className="relative mx-[calc(50%_-_min(50vw_-_8px,600px))] h-[calc(clamp(290px,78vw,338px)_+_1.375rem)] md:h-125 touch-pan-y touch-pinch-zoom select-none overflow-x-clip perspective-[1400px]"
        onPointerDown={startSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={() => {
          swipeStartRef.current = null
        }}
        onClickCapture={blockSwipeClick}
      >
        {projects.map((project, index) => (
          <a
            className={index === active ? `${card} card-glare` : card}
            style={cardStyle(loopOffset(index, active, total))}
            href={caseStudyHref(project.slug)}
            ref={(element) => {
              cardRefs.current[index] = element
            }}
            onClick={(event) => handleCardClick(index, event)}
            onFocus={(event) => {
              // keyboard focus only, a mouse press would bring it forward before the click lands
              if (event.currentTarget.matches(':focus-visible')) show(index)
            }}
            draggable={false}
            aria-labelledby={`carousel-${project.slug}-title`}
            aria-describedby={`carousel-${project.slug}-summary`}
            aria-current={index === active || undefined}
            key={project.slug}
          >
            <CardFace project={project} />
          </a>
        ))}
      </div>

      <div className="mt-3 flex justify-center">
        {projects.map((project, index) => (
          <button
            className="grid h-11 min-w-6 place-items-center px-0.5"
            type="button"
            onClick={() => show(index)}
            aria-label={`Show ${project.title}`}
            aria-current={index === active || undefined}
            key={project.slug}
          >
            <span
              className={`block h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${index === active ? 'w-[22px] bg-slate-950 dark:bg-white' : 'w-1.5 bg-slate-300 dark:bg-neutral-600'}`}
            />
          </button>
        ))}
      </div>
    </div>
  )
}
