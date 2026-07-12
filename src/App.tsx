import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/auth-context'
import { MainLayout } from './layouts/MainLayout'
import { DashboardPage } from './pages/DashboardPage'
import { AssetsPage } from './pages/AssetsPage'
import { QRPage } from './pages/QRPage'
import { PublicAssetPage } from './pages/PublicAssetPage'
import { IssueReportPage } from './pages/IssueReportPage'
import { AITriagePage } from './pages/AITriagePage'
import { IssuesWorkflowPage } from './pages/IssuesWorkflowPage'
import { MaintenanceModulePage } from './pages/MaintenanceModulePage'
import { GlobalSearchPage } from './pages/GlobalSearchPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'

function ProtectedApp() {
  const { isAuthenticated } = useAuth()

  const router = createBrowserRouter([
    {
      path: '/',
      element: isAuthenticated ? <MainLayout /> : <LoginPage />,
      children: isAuthenticated
        ? [
            { index: true, element: <DashboardPage /> },
            { path: 'assets', element: <AssetsPage /> },
            { path: 'global-search', element: <GlobalSearchPage /> },
            { path: 'maintenance', element: <MaintenanceModulePage /> },
            { path: 'qr-codes', element: <QRPage /> },
            { path: 'ai-triage', element: <AITriagePage /> },
            { path: 'issues-workflow', element: <IssuesWorkflowPage /> },
            { path: 'settings', element: <DashboardPage /> },
          ]
        : [],
    },
    { path: '/login', element: <LoginPage /> },
    { path: '/register', element: <RegisterPage /> },
    { path: '/public-assets/:assetCode', element: <PublicAssetPage /> },
    { path: '/report-issue/:assetCode', element: <IssueReportPage /> },
    { path: '/forgot-password', element: <ForgotPasswordPage /> },
    { path: '/reset-password', element: <ResetPasswordPage /> },
  ])

  return <RouterProvider router={router} />
}

function App() {
  return (
    <AuthProvider>
      <ProtectedApp />
    </AuthProvider>
  )
}

export default App
