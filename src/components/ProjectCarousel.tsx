import { Fragment, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent, WheelEvent } from 'react'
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
const swipeMinPx = 32
const dragDeadzonePx = 6
const flickMinPx = 16
const flickVelocity = 0.3
const swipeClickBlockMs = 350
const wheelResetMs = 180
const maxDragRatio = 0.85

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
  const [dragging, setDragging] = useState(false)
  const [dragRatio, setDragRatio] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const activeRef = useRef(active)
  const zoomingRef = useRef(zooming)
  const zoomTimerRef = useRef<number | undefined>(undefined)
  const swipeStartRef = useRef<{
    x: number
    y: number
    lastDx: number
    startTime: number
    pointerId?: number
    dragging: boolean
    source: 'touch' | 'pointer'
  } | null>(null)
  const lastSwipeAtRef = useRef(-Infinity)
  const wheelAccumRef = useRef(0)
  const wheelLastRef = useRef(0)
  const wheelLockUntilRef = useRef(0)
  const total = projects.length

  activeRef.current = active
  zoomingRef.current = zooming

  useEffect(() => {
    lastActive = active
  }, [active])

  useEffect(() => () => window.clearTimeout(zoomTimerRef.current), [])

  const show = (index: number) => {
    if (!zooming) setActive((index + total) % total)
  }

  const stepBy = (delta: number) => {
    if (!zoomingRef.current) setActive((current) => (current + delta + total) % total)
  }

  // non-passive touchmove locks horizontal swipes before mobile scrolling cancels them
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const onTouchStart = (event: TouchEvent) => {
      if (zoomingRef.current || event.touches.length !== 1) return
      if ((event.target as Element | null)?.closest('a[target="_blank"], button')) return

      const touch = event.touches[0]
      swipeStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        lastDx: 0,
        startTime: performance.now(),
        dragging: false,
        source: 'touch',
      }
    }

    const onTouchMove = (event: TouchEvent) => {
      const start = swipeStartRef.current
      if (!start || start.source !== 'touch') return

      if (event.touches.length !== 1) {
        swipeStartRef.current = null
        setDragging(false)
        setDragRatio(0)
        return
      }

      const touch = event.touches[0]
      const dx = touch.clientX - start.x
      const dy = touch.clientY - start.y

      if (!start.dragging) {
        if (Math.abs(dx) < dragDeadzonePx && Math.abs(dy) < dragDeadzonePx) return
        if (Math.abs(dy) > Math.abs(dx) * 1.25) {
          swipeStartRef.current = null
          return
        }
        start.dragging = true
        setDragging(true)
      }

      if (event.cancelable) event.preventDefault()
      start.lastDx = dx
      const cardWidth = cardRefs.current[activeRef.current]?.offsetWidth || 260
      setDragRatio(Math.max(-maxDragRatio, Math.min(maxDragRatio, dx / cardWidth)))
    }

    const finishTouch = (event: TouchEvent) => {
      const start = swipeStartRef.current
      if (!start || start.source !== 'touch') return
      swipeStartRef.current = null
      if (!start.dragging) return

      const dx = event.changedTouches[0] ? event.changedTouches[0].clientX - start.x : start.lastDx
      const elapsed = Math.max(1, performance.now() - start.startTime)
      const velocity = Math.abs(dx) / elapsed

      setDragging(false)
      setDragRatio(0)
      lastSwipeAtRef.current = performance.now()

      if (Math.abs(dx) >= swipeMinPx || (Math.abs(dx) >= flickMinPx && velocity >= flickVelocity)) {
        stepBy(dx < 0 ? 1 : -1)
      }
    }

    track.addEventListener('touchstart', onTouchStart, { passive: true })
    track.addEventListener('touchmove', onTouchMove, { passive: false })
    track.addEventListener('touchend', finishTouch, { passive: true })
    track.addEventListener('touchcancel', finishTouch, { passive: true })
    return () => {
      track.removeEventListener('touchstart', onTouchStart)
      track.removeEventListener('touchmove', onTouchMove)
      track.removeEventListener('touchend', finishTouch)
      track.removeEventListener('touchcancel', finishTouch)
    }
  }, [total])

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

  const startSwipe = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch' || zooming) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if ((event.target as Element | null)?.closest('a[target="_blank"], button')) return

    swipeStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      lastDx: 0,
      startTime: performance.now(),
      pointerId: event.pointerId,
      dragging: false,
      source: 'pointer',
    }
  }

  const moveSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current
    if (!start || start.source !== 'pointer' || start.pointerId !== event.pointerId) return

    const dx = event.clientX - start.x
    const dy = event.clientY - start.y

    if (!start.dragging) {
      if (Math.abs(dx) < dragDeadzonePx && Math.abs(dy) < dragDeadzonePx) return
      if (Math.abs(dy) > Math.abs(dx) * 1.25) {
        swipeStartRef.current = null
        return
      }
      start.dragging = true
      setDragging(true)
      event.currentTarget.setPointerCapture?.(event.pointerId)
    }

    start.lastDx = dx
    const cardWidth = cardRefs.current[active]?.offsetWidth || 320
    setDragRatio(Math.max(-maxDragRatio, Math.min(maxDragRatio, dx / cardWidth)))
  }

  const finishSwipe = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const start = swipeStartRef.current
    if (!start || start.source !== 'pointer' || start.pointerId !== event.pointerId) return
    swipeStartRef.current = null

    if (!start.dragging) return

    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    const dx = event.clientX - start.x
    const elapsed = Math.max(1, performance.now() - start.startTime)
    const velocity = Math.abs(dx) / elapsed

    setDragging(false)
    setDragRatio(0)
    lastSwipeAtRef.current = performance.now()

    if (!cancelled && (Math.abs(dx) >= swipeMinPx || (Math.abs(dx) >= flickMinPx && velocity >= flickVelocity))) {
      stepBy(dx < 0 ? 1 : -1)
    }
  }

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (zooming) return
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || Math.abs(event.deltaX) < 4) return

    const now = performance.now()
    if (now < wheelLockUntilRef.current) return

    if (now - wheelLastRef.current > wheelResetMs) wheelAccumRef.current = 0
    wheelLastRef.current = now
    wheelAccumRef.current += event.deltaX

    if (Math.abs(wheelAccumRef.current) >= swipeMinPx) {
      const direction = wheelAccumRef.current > 0 ? 1 : -1
      wheelAccumRef.current = 0
      wheelLockUntilRef.current = now + slideMs + 80
      show(active + direction)
    }
  }

  // a swipe that ends on a card shouldn't also click it (keyboard clicks have detail 0)
  const blockSwipeClick = (event: MouseEvent) => {
    if (performance.now() - lastSwipeAtRef.current < swipeClickBlockMs && event.detail !== 0) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  const cardStyle = (offset: number): CSSProperties => {
    const effectiveOffset = zooming ? offset : offset + dragRatio
    const distance = Math.abs(effectiveOffset)
    const isFront = offset === 0
    const style = {
      '--depth': distance,
      zIndex: Math.round((total - distance) * 10),
      transform: `translateX(${effectiveOffset * spreadPercent - 50}%) scale(${Math.max(0.75, 1 - distance * scaleStep)}) rotateY(${effectiveOffset * -tiltDegrees}deg)`,
      transitionDuration: dragging ? '0ms' : `${slideMs}ms`,
    } as CSSProperties

    if (!zooming) return style
    if (!isFront) return { ...style, opacity: 0, transitionDuration: `${fadeMs}ms` }
    return { ...style, transform: `translateX(-50%) scale(${zoomScale})`, opacity: 0, transitionDuration: `${zoomMs}ms`, transitionTimingFunction: 'ease-in' }
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Project carousel" onKeyDown={handleKeyDown}>
      {/* breaks out of the container for the side cards, 8px short of the edges to clear the scrollbar */}
      <div
        ref={trackRef}
        className={`relative mx-[calc(50%_-_min(50vw_-_8px,600px))] h-[calc(clamp(390px,111vw,450px)_+_1.375rem)] md:h-135 touch-pan-y touch-pinch-zoom overscroll-x-contain select-none [-webkit-touch-callout:none] overflow-x-clip perspective-[1400px] ${dragging ? 'is-dragging' : ''}`}
        onPointerDown={startSwipe}
        onPointerMove={moveSwipe}
        onPointerUp={(event) => finishSwipe(event, false)}
        onPointerCancel={(event) => finishSwipe(event, true)}
        onWheel={handleWheel}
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
