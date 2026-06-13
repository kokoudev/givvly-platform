import { createFileRoute, redirect } from '@tanstack/react-router'
import { ProfilePage } from '../../src/pages/ProfilePage'

export const Route = createFileRoute()({
  beforeLoad: () => {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      throw redirect({
        to: '/auth/login',
      })
    }
  },
  component: ProfilePage,
})
