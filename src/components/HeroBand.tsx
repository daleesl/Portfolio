import { MapPin } from 'lucide-react'
import WaterDots from '@/components/WaterDots'
import { certifications } from '@/data/certifications'
import { currentlyBuilding, location } from '@/data/profile'
import { stackGroups, toolRows } from '@/data/tools'

// counted from the data files so they stay true as things get added
const stats = [
  { value: toolRows.flatMap((row) => row.tools).length, label: 'Tools used' },
  { value: stackGroups.length, label: 'Focus areas' },
  { value: certifications.filter((item) => item.kind === 'Award').length, label: 'Hackathon award' },
]

const halo =
  '[text-shadow:0_0_4px_#fff,0_0_10px_#fff,0_0_16px_#fff] dark:[text-shadow:0_0_4px_#000,0_0_10px_#000,0_0_16px_#000]'

export default function HeroBand({ darkMode }: { darkMode: boolean }) {
  return (
    <div className="relative flex min-h-48 flex-wrap items-center justify-between gap-7 overflow-hidden rounded-xl py-9 sm:px-5">
      <WaterDots darkMode={darkMode} />

      <div className={`relative flex flex-col gap-2.5 px-3 py-2 text-[13px] ${halo}`}>
        <p className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-sky-500 ring-4 ring-sky-500/20" aria-hidden="true" />
          {currentlyBuilding}
        </p>
        <p className="flex items-center gap-2 text-slate-600 dark:text-neutral-400">
          <MapPin className="-mx-[3px]" size={14} aria-hidden="true" />
          {location}
        </p>
      </div>

      <dl className={`relative grid w-full grid-cols-3 gap-2 border-l-3 border-slate-400 px-3 py-1 md:flex md:w-auto md:gap-x-8 md:px-4 text-center dark:border-neutral-500 ${halo}`}>
        {stats.map((stat) => (
          <div className="flex flex-col items-center gap-2" key={stat.label}>
            <dt className="order-2 max-w-24font-mono text-[9px] font-semibold tracking-[0.1em] md:text-[10px] md:tracking-[0.16em] text-slate-600 uppercase dark:text-neutral-300">
              {stat.label}
            </dt>
            <dd className="text-[26px] leading-none font-medium md:text-[32px]">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
