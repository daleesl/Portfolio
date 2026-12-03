import { ArrowUpRight } from 'lucide-react'
import { techIcons } from '@/data/tools'
import type { Project } from '@/types'

const previewBox = 'relative mt-3 min-h-0 flex-1 overflow-hidden rounded-[10px]'

// phone screens in frames, a web page edge to edge, or the number when there is no picture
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

  return (
    <span className={`${previewBox} dot-pattern flex justify-center gap-2.5`}>
      {pictures.map((src, index) => (
        <img
          className={`${index > 0 ? 'mt-8' : 'mt-3'} aspect-[1/2] w-[44%] max-w-27 md:max-w-33 self-start rounded-t-2xl border-3 border-b-0 border-slate-800 object-cover object-top dark:border-neutral-700`}
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          key={src}
        />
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
      <span className="mt-3 flex items-center gap-2 text-[9px] md:mt-3.5 md:text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500 dark:text-neutral-400">
        View project <ArrowUpRight size={12} aria-hidden="true" />
      </span>
    </>
  )
}
