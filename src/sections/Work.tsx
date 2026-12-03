import { ChevronRight } from 'lucide-react'
import AnimatedContent from '@/components/AnimatedContent'
import ProjectCarousel from '@/components/ProjectCarousel'
import { featuredProjects } from '@/data/projects'
import { allProjectsHref } from '@/hooks/useProjectRoute'
import { eyebrow, section } from '@/lib/ui'

export default function Work() {
  return (
    <section className={section} id="work" aria-labelledby="work-title">
      <AnimatedContent className="mb-10" blur={4}>
        <p className={eyebrow}>Selected work</p>
        <h2 className="mt-3 font-pixel text-3xl font-normal lowercase md:text-[40px]" id="work-title">
          Projects
        </h2>
      </AnimatedContent>

      <AnimatedContent>
        <ProjectCarousel projects={featuredProjects} />
      </AnimatedContent>

      <AnimatedContent className="mt-10 flex justify-center">
        <a
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-slate-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          href={allProjectsHref}
        >
          View all projects <ChevronRight size={16} />
        </a>
      </AnimatedContent>
    </section>
  )
}
