import { Link } from 'react-router-dom'
import { colorFor, employmentLabel, salaryLabel, workModeLabel } from '../lib/format'
import type { Job } from '../lib/types'

interface Props {
  job: Job
  index?: number
  /** Rota base do detalhe: '/jobs' no portal ou '/dashboard/job' dentro do painel. */
  basePath?: string
  /** Estado enviado ao detalhe (usado pelo painel para voltar aos resultados). */
  state?: unknown
}

export default function JobCard({ job, index = 0, basePath = '/jobs', state }: Props) {
  return (
    <Link
      className="group flex min-h-44 gap-4 rounded-lg border border-[#ededed] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#9ec7ff] hover:shadow-[0_12px_30px_rgba(1,70,177,0.10)]"
      state={state}
      to={`${basePath}/${job.slug}`}
    >
      <div
        className="grid size-14 shrink-0 place-items-center rounded-xl text-lg font-semibold text-white"
        style={{ backgroundColor: colorFor(index) }}
      >
        {job.companyName.slice(0, 1)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-[#757575]">{job.companyName}</p>
        <h3 className="mt-1 text-lg font-medium text-[#222] group-hover:text-[#005ddc]">
          {job.title}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded bg-[#eff5ff] px-2 py-1 text-[#005ddc]">
            {employmentLabel(job.employmentType)}
          </span>
          <span className="rounded bg-[#eff5ff] px-2 py-1 text-[#005ddc]">
            {workModeLabel(job.workMode)}
          </span>
        </div>
        <p className="mt-3 text-xs text-[#515151]">{job.location}</p>
        <p className="mt-2 text-sm font-medium text-[#005ddc]">{salaryLabel(job)}</p>
      </div>
    </Link>
  )
}
