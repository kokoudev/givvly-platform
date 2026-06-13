import { createFileRoute, redirect } from '@tanstack/react-router'
import { CreateCampaignPage } from '../../src/pages/CreateCampaignPage'

export const Route = createFileRoute()({
  beforeLoad: () => {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      throw redirect({
        to: '/auth/login',
        search: { redirect: '/campaigns/create' },
      })
    }
  },
  component: CreateCampaignPage,
})
