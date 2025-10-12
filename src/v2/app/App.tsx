import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppQueryProvider } from './QueryProvider'
import { AuthProvider } from './AuthProvider'
import Dashboard from '../features/Dashboard'
import References from '../features/References'
import MyProfile from '../features/MyProfile'
import MyDocuments from '../features/MyDocuments'
import MyTraining from '../features/MyTraining'
import TimeClock from '../features/TimeClock'
import TimeOff from '../features/TimeOff'
import Login from '../features/Login'
import Signup from '../features/Signup'
import NotFound from '../features/NotFound'
import Landing from '../features/Landing'
import StaffManagement from '../features/Admin/StaffManagement'
import ManageReferences from '../features/Admin/ManageReferences'
import AllDocuments from '../features/Admin/AllDocuments'
import PayrollReports from '../features/Admin/PayrollReports'
import StaffOnboarding from '../features/Admin/StaffOnboarding'
import ComplianceForms from '../features/Admin/ComplianceForms'
import TimeOffManagement from '../features/Admin/TimeOffManagement'
import { initSentry } from '../lib/sentry'
import RootLayout from './RootLayout'
import '../lib/pwa'
import RequireAuth from './RequireAuth'
import RequireAdmin from './RequireAdmin'

initSentry()

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Landing /> },
      { path: 'references', element: <References /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'dashboard', element: <Dashboard /> },
          { path: 'my-profile', element: <MyProfile /> },
          { path: 'my-documents', element: <MyDocuments /> },
          { path: 'my-training', element: <MyTraining /> },
          // Staff-accessible onboarding route (uses internal role checks)
          { path: 'my-onboarding', element: <StaffOnboarding /> },
          { path: 'time-clock', element: <TimeClock /> },
          { path: 'time-off', element: <TimeOff /> },
          {
            element: <RequireAdmin />,
            children: [
              { path: 'admin/staff-management', element: <StaffManagement /> },
              { path: 'admin/manage-references', element: <ManageReferences /> },
              { path: 'admin/all-documents', element: <AllDocuments /> },
              { path: 'admin/payroll-reports', element: <PayrollReports /> },
              { path: 'admin/staff-onboarding', element: <StaffOnboarding /> },
              { path: 'admin/compliance-forms', element: <ComplianceForms /> },
              { path: 'admin/time-off-management', element: <TimeOffManagement /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <Signup /> },
  { path: '*', element: <NotFound /> },
])

export default function AppV2() {
  return (
    <AppQueryProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </AppQueryProvider>
  )
}
