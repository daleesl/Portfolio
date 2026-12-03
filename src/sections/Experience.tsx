import { ArrowRight } from 'lucide-react'
import AnimatedContent from '@/components/AnimatedContent'
import Badge from '@/components/Badge'
import { eventHref } from '@/hooks/useProjectRoute'
import { eyebrow, section } from '@/lib/ui'

export default function Experience() {
  return (
    <section className={section} id="experience" aria-labelledby="exp-title">
      <AnimatedContent>
        <p className={`${eyebrow} mb-8`}>Experience</p>
      </AnimatedContent>
      <AnimatedContent className="flex flex-wrap items-start gap-x-8 gap-y-5" stagger={0.05}>
        <a
          className="block w-full shrink-0 overflow-hidden rounded-lg border border-slate-200 transition-colors hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:w-90 dark:border-neutral-800 dark:hover:border-neutral-500"
          href={eventHref('pup-hackathon-2026')}
          aria-label="View the PUP Hackathon 2026 event"
        >
          {/* anchored to the bottom so the team name stays in frame */}
          <img
            className="aspect-[4/3] w-full object-cover object-bottom"
            src="/assets/images/events/pup-hackathon-2026/main-qualifier.jpg"
            alt=""
            loading="lazy"
          />
        </a>
        <div className="min-w-0 flex-[1_1_260px]">
          <p className="font-mono text-[11px] uppercase tracking-wide text-slate-500 dark:text-neutral-400">Oct 2026</p>
          <h3 className="mt-2 text-xl font-semibold" id="exp-title">PUP Hackathon 2026: Uthack ang Puhunan</h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-neutral-400">Front-End Developer, Team Innobyte</p>
          <Badge>3rd Runner-Up · Top 10 Finalist</Badge>
          <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-neutral-400">
            Built Konektado's front end as one of two developers on the team and contributed to backend features, taking
            the app from idea to a working product for the finals.
          </p>
          <a
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wide hover:text-sky-700 dark:hover:text-sky-400"
            href={eventHref('pup-hackathon-2026')}
          >
            View event <ArrowRight size={14} />
          </a>
        </div>
      </AnimatedContent>
    </section>
  )
}
