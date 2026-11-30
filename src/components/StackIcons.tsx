import { stackGroups } from '@/data/tools'
import { eyebrow } from '@/lib/ui'

export default function StackIcons() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:flex md:justify-between md:gap-0">
      {stackGroups.map((group, index) => (
        <div
          className={index > 0 ? 'md:border-l md:border-slate-200 md:pl-5 md:dark:border-neutral-800' : ''}
          key={group.title}
        >
          <p className={eyebrow}>{group.title}</p>
          <ul className="mt-2 -ml-1 flex flex-wrap" aria-label={group.title}>
            {group.tools.map(({ name, icon: Icon }) => (
              <li key={name}>
                {/* a button so keyboard focus and taps show the name too */}
                <button
                  className="group relative grid size-7 place-items-center rounded-md md:size-8 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 focus:bg-slate-100 focus:text-slate-950 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus:bg-neutral-800 dark:focus:text-white"
                  type="button"
                  aria-label={name}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span
                    className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 -translate-x-1/2 rounded-md bg-slate-950 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100 dark:bg-white dark:text-neutral-950"
                    aria-hidden="true"
                  >
                    {name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
