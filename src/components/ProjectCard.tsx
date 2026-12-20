import { ArrowUpRight } from 'lucide-react'
import { techIcons } from '@/data/tools'
import type { Project } from '@/types'

const previewBox = 'relative mt-3 min-h-0 flex-1 overflow-hidden rounded-[10px]'
// flip to false to revert to the unframed angled preview
const framedPhonePreview = true

const toneClass: Record<NonNullable<Project['previewTone']>, string> = {
  ocean: 'phone-tone-ocean',
  sky: 'phone-tone-sky',
  lime: 'phone-tone-lime',
}

const layoutPhoneClasses: Record<NonNullable<Project['previewLayout']>, [string, string]> = {
  'angled-left': ['phone-angled-left-0 android-phone-left-rim', 'phone-angled-left-1 android-phone-right-rim'],
  'angled-right': ['phone-angled-right-0 android-phone-left-rim', 'phone-angled-right-1 android-phone-right-rim'],
  fanned: ['phone-fanned-0 android-phone-left-rim', 'phone-fanned-1 android-phone-right-rim'],
}

// phone screens in angled frames, a web page edge to edge, or the number when there is no picture
function Preview({ project }: { project: Project }) {
  const pictures = project.preview ?? []

  if (pictures.length === 0) {
    return (
      <span className={`${previewBox} dot-pattern grid place-items-center`} aria-hidden="true">
        <span className="font-pixel text-[40px] leading-none text-slate-300 md:text-[72px] dark:text-neutral-700">{project.number}</span>
      </span>
    )
  }

  if (project.screenType === 'web') {
    return (
      <span className={`${previewBox} block`}>
        <img className="absolute inset-0 size-full object-cover" src={pictures[0]} alt="" loading="lazy" draggable={false} />
      </span>
    )
  }

  const layout = project.previewLayout ?? 'angled-left'
  const stageTone = project.previewTone ? toneClass[project.previewTone] : 'dot-pattern'
  const frameClasses = layoutPhoneClasses[layout]

  return (
    <span className={`${previewBox} phone-stage ${framedPhonePreview ? 'phone-stage-framed' : 'pt-1'} ${stageTone} flex justify-center`}>
      {pictures.slice(0, 2).map((src, index) => (
        <span
          className={`android-phone ${frameClasses[index]} aspect-[9/19.5] w-[43%] max-w-[136px] shrink-0 self-start rounded-[18px] p-[3px] md:rounded-[22px] md:p-[4px]`}
          key={src}
        >
          <span className="android-screen relative block size-full overflow-hidden rounded-[14px] bg-neutral-950 md:rounded-[17px]">
            <img
              className="block size-full object-cover object-top"
              src={src}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
            <span
              className="pointer-events-none absolute top-[5px] left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-[#09090b] ring-1 ring-white/15 md:top-[6px] md:size-[6px]"
              aria-hidden="true"
            />
            <span className="android-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
          </span>
        </span>
      ))}
    </span>
  )
}

// the inside of a project card, shared by the home carousel and /projects
export default function ProjectCard({ project }: { project: Project }) {
  const badges = project.tags.filter((tag) => techIcons[tag])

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

      <Preview project={project} />

      <span className="mt-3 flex pl-2">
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

      <h3 className="mt-3 text-xl leading-[1.1] md:mt-3.5 md:text-[29px]" id={`${project.slug}-title`}>{project.title}</h3>
      <p className="mt-2 line-clamp-4 text-xs leading-[1.55] md:line-clamp-none md:text-sm md:leading-[1.6] text-slate-600 dark:text-neutral-400" id={`${project.slug}-summary`}>
        {project.summary}
      </p>
      <span className="view-project-label mt-3 flex w-fit items-center gap-2 text-[9px] md:mt-3.5 md:text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500 transition-colors dark:text-neutral-400">
        View project <ArrowUpRight size={12} aria-hidden="true" />
      </span>
    </>
  )
}
