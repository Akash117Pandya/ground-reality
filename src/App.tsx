import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { MainLayout } from '@/layouts/MainLayout'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AppProvider } from '@/context/AppContext'
import { AuthProvider } from '@/auth/AuthContext'
import { ProtectedRoute } from '@/auth/ProtectedRoute'
import { LoadingState } from '@/components/common/LoadingState'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'

const CitizenPortal = lazy(() => import('@/pages/public/CitizenPortal'))
const ExistingProblems = lazy(() => import('@/pages/public/ExistingProblems'))
const IssueDetail = lazy(() => import('@/pages/public/IssueDetail'))
const TrackReport = lazy(() => import('@/pages/public/TrackReport'))
const AdminLogin = lazy(() => import('@/pages/public/AdminLogin'))

const CommandCenter = lazy(() => import('@/pages/CommandCenter'))
const ConstituencyExplorer = lazy(() => import('@/pages/ConstituencyExplorer'))
const IssueIntelligence = lazy(() => import('@/pages/IssueIntelligence'))
const StateResearchCoverage = lazy(() => import('@/pages/StateResearchCoverage'))
const AIAgentCenter = lazy(() => import('@/pages/AIAgentCenter'))
const SocialListening = lazy(() => import('@/pages/SocialListening'))
const NewsIntelligence = lazy(() => import('@/pages/NewsIntelligence'))
const ComplaintAnalysis = lazy(() => import('@/pages/ComplaintAnalysis'))
const SemanticDataExplorer = lazy(() => import('@/pages/SemanticDataExplorer'))
const GeospatialIntelligence = lazy(() => import('@/pages/GeospatialIntelligence'))
const TrendAnalysis = lazy(() => import('@/pages/TrendAnalysis'))
const ComparativeAnalytics = lazy(() => import('@/pages/ComparativeAnalytics'))
const ReportsInsights = lazy(() => import('@/pages/ReportsInsights'))
const DataSources = lazy(() => import('@/pages/DataSources'))
const DataPipelines = lazy(() => import('@/pages/DataPipelines'))
const Settings = lazy(() => import('@/pages/Settings'))
const ReportProblem = lazy(() => import('@/pages/ReportProblem'))
const ReportManagement = lazy(() => import('@/pages/ReportManagement'))
const NotFound = lazy(() => import('@/pages/NotFound'))

function PageFallback() {
  return (
    <div className="rounded-card border border-line bg-white p-6 shadow-card">
      <LoadingState label="Loading module" rows={4} />
    </div>
  )
}

function Suspended({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{children}</Suspense>
}

/**
 * `/admin` is an entry point only. A signed-in administrator continues to the
 * command center. Everyone else goes to the sign-in screen. Neither route is
 * opened from the public citizen portal on its own.
 */
function AdminEntry() {
  const { isAuthenticated } = useAuth()
  return <Navigate to={isAuthenticated ? '/admin/command-center' : '/admin/login'} replace />
}

/** Existing module routes, now served only inside the authenticated admin area. */
const ADMIN_MODULES: { path: string; element: React.ReactNode }[] = [
  { path: '/admin/command-center', element: <CommandCenter /> },
  { path: '/admin/constituency-explorer', element: <ConstituencyExplorer /> },
  { path: '/admin/state-coverage', element: <StateResearchCoverage /> },
  { path: '/admin/issue-intelligence', element: <IssueIntelligence /> },
  { path: '/admin/ai-agent-center', element: <AIAgentCenter /> },
  { path: '/admin/social-listening', element: <SocialListening /> },
  { path: '/admin/news-intelligence', element: <NewsIntelligence /> },
  { path: '/admin/complaint-analysis', element: <ComplaintAnalysis /> },
  { path: '/admin/semantic-data-explorer', element: <SemanticDataExplorer /> },
  { path: '/admin/geospatial-intelligence', element: <GeospatialIntelligence /> },
  { path: '/admin/trend-analysis', element: <TrendAnalysis /> },
  { path: '/admin/comparative-analytics', element: <ComparativeAnalytics /> },
  { path: '/admin/reports', element: <ReportsInsights /> },
  { path: '/admin/data-sources', element: <DataSources /> },
  { path: '/admin/data-pipelines', element: <DataPipelines /> },
  { path: '/admin/settings', element: <Settings /> },
  { path: '/admin/report-management', element: <ReportManagement /> },
]

/** Old bookmarks without the /admin prefix still resolve, then hit route protection. */
const LEGACY_REDIRECTS = [
  'command-center',
  'constituency-explorer',
  'state-coverage',
  'issue-intelligence',
  'ai-agent-center',
  'social-listening',
  'news-intelligence',
  'complaint-analysis',
  'semantic-data-explorer',
  'geospatial-intelligence',
  'trend-analysis',
  'comparative-analytics',
  'reports-insights',
  'data-sources',
  'data-pipelines',
  'settings',
  'report-problem/manage',
]

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <ErrorBoundary>
          <Routes>
            {/* Public citizen portal: the default entry point for every visitor. */}
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<Suspended><CitizenPortal /></Suspended>} />
              <Route path="/report-problem" element={<Suspended><ReportProblem /></Suspended>} />
              <Route path="/existing-problems" element={<Suspended><ExistingProblems /></Suspended>} />
              <Route path="/existing-problems/:issueId" element={<Suspended><IssueDetail /></Suspended>} />
              <Route path="/track-report" element={<Suspended><TrackReport /></Suspended>} />
              <Route path="*" element={<Suspended><NotFound /></Suspended>} />
            </Route>

            {/* Separately branded administrator sign-in. Only reachable by explicit navigation. */}
            <Route path="/admin/login" element={<Suspended><AdminLogin /></Suspended>} />
            <Route path="/admin" element={<AdminEntry />} />

            {/* Protected administrative application */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                {ADMIN_MODULES.map((module) => (
                  <Route
                    key={module.path}
                    path={module.path}
                    element={<Suspended>{module.element}</Suspended>}
                  />
                ))}
                {/* Unknown admin paths stay inside the protected area. */}
                <Route path="/admin/*" element={<Suspended><NotFound /></Suspended>} />
              </Route>
            </Route>

            {LEGACY_REDIRECTS.map((path) => (
              <Route
                key={path}
                path={`/${path}`}
                element={
                  <Navigate
                    to={`/admin/${
                      path === 'report-problem/manage'
                        ? 'report-management'
                        : path === 'reports-insights'
                          ? 'reports'
                          : path
                    }`}
                    replace
                  />
                }
              />
            ))}
          </Routes>
        </ErrorBoundary>
      </AppProvider>
    </AuthProvider>
  )
}
