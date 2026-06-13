import { createFileRoute, redirect } from '@tanstack/react-router'
import { DashboardPage } from '../../src/pages/DashboardPage'

export const Route = createFileRoute()({
  beforeLoad: () => {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      throw redirect({
        to: '/auth/login',
        search: { redirect: '/dashboard' },
      })
    }
  },
  component: DashboardPage,
})
