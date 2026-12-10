import { useParams } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import JobDetailContent from '../components/JobDetailContent'

/** Detalhe da vaga aberto dentro do painel (a partir da busca interna). */
export default function PanelJobDetailPage() {
  const { slug } = useParams()

  return (
    <DashboardShell>
      <JobDetailContent basePath="/dashboard/job" slug={slug} />
    </DashboardShell>
  )
}
