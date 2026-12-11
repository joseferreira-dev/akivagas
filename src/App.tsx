import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Account from './pages/Account'
import Companies from './pages/Companies'
import CompanyPage from './pages/CompanyPage'
import CompanyProfile from './pages/CompanyProfile'
import Dashboard from './pages/Dashboard'
import Home from './pages/Home'
import JobDetail from './pages/JobDetail'
import JobEdit from './pages/JobEdit'
import Jobs from './pages/Jobs'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import PanelJobDetail from './pages/PanelJobDetail'
import PanelJobs from './pages/PanelJobs'
import PostJob from './pages/PostJob'
import PublicResume from './pages/PublicResume'
import Resume from './pages/Resume'
import Signup from './pages/Signup'
import StaffDashboard from './pages/StaffDashboard'
import Team from './pages/Team'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:slug" element={<JobDetail />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/curriculo/:slug" element={<PublicResume />} />
        <Route path="/empresa/:slug" element={<CompanyPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard/account" element={<Account />} />
          <Route path="/dashboard/vagas" element={<PanelJobs />} />
          <Route path="/dashboard/job/:slug" element={<PanelJobDetail />} />
        </Route>

        <Route element={<ProtectedRoute roles={['candidate', 'recruiter']} />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/resume" element={<Resume />} />
        </Route>

        <Route element={<ProtectedRoute roles={['recruiter', 'company']} />}>
          <Route path="/dashboard/staff" element={<StaffDashboard />} />
          <Route path="/dashboard/post-job" element={<PostJob />} />
          <Route path="/dashboard/jobs/:slug/edit" element={<JobEdit />} />
          <Route path="/dashboard/team" element={<Team />} />
        </Route>

        <Route element={<ProtectedRoute roles={['company']} />}>
          <Route path="/dashboard/company" element={<CompanyProfile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
