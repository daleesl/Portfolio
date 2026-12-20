import { ArrowUpRight } from 'lucide-react'
import type { Project } from '@/types'

// sits over a card's bottom right corner, as a sibling since links can't nest
export default function ProjectSiteLink({ project, active = true }: { project: Project; active?: boolean }) {
  const site = project.links?.[0]
  if (!site) return null

  return (
    <a
      className={`${active ? 'pointer-events-auto' : ''} absolute right-3.5 bottom-0 flex min-h-11 items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.16em] text-slate-500 transition-colors hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-slate-950 md:right-[22px] md:bottom-1.5 md:text-[10px] dark:text-neutral-400 dark:hover:text-white dark:focus-visible:outline-white`}
      tabIndex={active ? undefined : -1}
      aria-hidden={active ? undefined : true}
      href={site.href}
      target="_blank"
      rel="noreferrer"
      draggable={false}
      aria-label={`Visit the ${project.title} website`}
    >
      Website <ArrowUpRight size={12} aria-hidden="true" />
    </a>
  )
}
