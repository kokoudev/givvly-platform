import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import DashboardPage from './pages/DashboardPage'
import UsersPage from './pages/UsersPage'
import UserDetailPage from './pages/UserDetailPage'
import CampaignsPage from './pages/CampaignsPage'
import CampaignDetailPage from './pages/CampaignDetailPage'
import KYCPage from './pages/KYCPage'
import ReportsPage from './pages/ReportsPage'
import DonationsPage from './pages/DonationsPage'
import LoginPage from './pages/LoginPage'
import SettingsPage from './pages/SettingsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import PremiumUsersPage from './pages/PremiumUsersPage'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'))

  if (!token) {
    return <LoginPage onLoginSuccess={(newToken: string) => setToken(newToken)} />
  }

  return (
    <div className="admin-shell">
      <div className="flex min-h-screen">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header onMenuClick={() => setSidebarOpen((value) => !value)} />
          <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-7xl">
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/users/:id" element={<UserDetailPage />} />
                <Route path="/campaigns" element={<CampaignsPage />} />
                <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
                <Route path="/kyc" element={<KYCPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/donations" element={<DonationsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/premium-users" element={<PremiumUsersPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

export default App
