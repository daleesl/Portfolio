import { ChevronRight } from 'lucide-react'
import { MdVerified } from 'react-icons/md'
import AnimatedContent from '@/components/AnimatedContent'
import HeroBand from '@/components/HeroBand'
import StackIcons from '@/components/StackIcons'
import { resumeUrl, socialLinks } from '@/data/profile'
import { toolkitHref } from '@/hooks/useProjectRoute'
import { container } from '@/lib/ui'

export default function Hero({ darkMode }: { darkMode: boolean }) {
  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
      <div className={`${container} pt-12 pb-20 md:pt-16 md:pb-24`}>
        <AnimatedContent>
          <p className="font-mono text-[13px] text-slate-500 dark:text-neutral-400">
            <span className="text-sky-700 dark:text-sky-400">dale.lee@dev</span>:~$ whoami
          </p>
        </AnimatedContent>

        <AnimatedContent className="mt-5 flex flex-wrap items-center gap-6 md:gap-7" delay={0.05} blur={4}>
          <img
            className="size-28 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-slate-200 dark:ring-neutral-700 md:size-39"
            src="/assets/images/profile-pic.jpg"
            alt="Dale Lee"
          />
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-3">
              <h1 className="font-pixel text-[44px] leading-none font-normal md:text-7xl" id="hero-title">
                Dale Lee
              </h1>
              {/* White dot behind the badge fills its check-mark cutout, so the check stays white in dark mode */}
              <span className="relative grid size-8 shrink-0 place-items-center md:size-10" title="This is Dale">
                <span className="absolute size-4 rounded-full bg-white md:size-5" />
                <MdVerified className="relative size-full text-sky-500" aria-hidden="true" />
              </span>
            </div>
            <p className="flex items-center gap-1 font-mono text-sm text-slate-600 dark:text-neutral-400">
              web dev · mobile dev · machine learning
              <span className="terminal-cursor ml-1 inline-block h-4 w-2 bg-sky-500" aria-hidden="true" />
            </p>
          </div>
        </AnimatedContent>

        <AnimatedContent className="mt-12" delay={0.1}>
          <h2 className="text-[32px] leading-[1.12] font-[650] tracking-tight md:text-[46px]">
            I Learn, Build &amp;{' '}
            <span className="font-pixel font-normal tracking-normal text-sky-600 dark:text-sky-400">Improve.</span>
          </h2>
          <p className="mt-4 max-w-[680px] text-[17px] leading-[1.85] text-slate-600 dark:text-neutral-400">
            I'm an IT student at PUP Santo Tomas who builds web and mobile apps. I treat every project as a chance to
            understand what's underneath. I'm still learning, and I enjoy turning real problems into apps people can
            actually use.
          </p>

          <div className="mt-10" id="stack">
            <StackIcons />
            <a
              className="mt-2 inline-flex min-h-11 items-center gap-1 font-mono text-[11px] uppercase tracking-wide text-slate-500 transition-colors hover:text-slate-950 dark:text-neutral-400 dark:hover:text-white"
              href={toolkitHref}
            >
              View all tools <ChevronRight size={14} />
            </a>
          </div>

          <div className="mt-9">
            <HeroBand darkMode={darkMode} />
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              className="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-slate-950 px-5.5 text-[15px] font-medium text-white transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-neutral-100 dark:text-neutral-950"
              href={resumeUrl}
              target="_blank"
              rel="noreferrer"
            >
              View Resume <ChevronRight size={16} />
            </a>
            <span className="mx-1.5 h-7 w-px bg-slate-200 dark:bg-neutral-800" />
            {socialLinks.map(({ label, href, icon: Icon, hover }) => (
              <a
                className={`grid size-11 place-items-center text-slate-500 transition hover:-translate-y-0.5 dark:text-neutral-400 ${hover}`}
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                aria-label={label}
                title={label}
              >
                <Icon size={20} />
              </a>
            ))}
          </div>
        </AnimatedContent>
      </div>
    </section>
  )
}
