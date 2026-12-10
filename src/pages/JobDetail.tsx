import { useParams } from 'react-router-dom'
import JobDetailContent from '../components/JobDetailContent'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'

export default function JobDetailPage() {
  const { slug } = useParams()

  return (
    <main>
      <SiteHeader />
      <JobDetailContent slug={slug} basePath="/jobs" />
      <SiteFooter />
    </main>
  )
}
