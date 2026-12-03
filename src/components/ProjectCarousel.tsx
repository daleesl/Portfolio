import { Fragment, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import ProjectCard from '@/components/ProjectCard'
import ProjectSiteLink from '@/components/ProjectSiteLink'
import { caseStudyHref, navigateTo } from '@/hooks/useProjectRoute'
import { projectCard } from '@/lib/ui'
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

const cardBox = 'absolute top-2.5 left-1/2 h-[clamp(390px,111vw,450px)] w-[min(64vw,275px)] md:h-130 md:w-[396px]'
const cardMotion = 'brightness-[calc(1_-_var(--depth)*0.05)] transition-[transform,filter,opacity] motion-reduce:transition-none dark:brightness-[calc(1_-_var(--depth)*0.35)]'
const card = `${projectCard} ${cardBox} ${cardMotion}`

// keeps your place when you come back from a case study
let lastActive = 0

// shortest way round the loop, so cards sit on both sides of the front one
function loopOffset(index: number, active: number, total: number) {
  const offset = (index - active + total) % total
  return offset > total / 2 ? offset - total : offset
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
        className="relative mx-[calc(50%_-_min(50vw_-_8px,600px))] h-[calc(clamp(390px,111vw,450px)_+_1.375rem)] md:h-135 touch-pan-y touch-pinch-zoom select-none overflow-x-clip perspective-[1400px]"
        onPointerDown={startSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={() => {
          swipeStartRef.current = null
        }}
        onClickCapture={blockSwipeClick}
      >
        {projects.map((project, index) => (
          <Fragment key={project.slug}>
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
              aria-labelledby={`${project.slug}-title`}
              aria-describedby={`${project.slug}-summary`}
              aria-current={index === active || undefined}
            >
              <ProjectCard project={project} />
            </a>
            {/* a twin box so the website link slides with its card */}
            {project.links && (
              <div className={`${cardBox} ${cardMotion} pointer-events-none`} style={cardStyle(loopOffset(index, active, total))}>
                <ProjectSiteLink project={project} active={index === active && !zooming} />
              </div>
            )}
          </Fragment>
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
