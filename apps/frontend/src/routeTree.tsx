import React from 'react'
import { createRootRoute, createRoute, redirect } from '@tanstack/react-router'
import { Layout } from './components/Layout'

// ── Pages Imports ──
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { DashboardPage } from './pages/DashboardPage'
import { LandingPage } from './pages/LandingPage'
import { CampaignsPage } from './pages/CampaignsPage'
import { CampaignDetailsPage } from './pages/CampaignDetailsPage'
import { CreateCampaignPage } from './pages/CreateCampaignPage'
import { ProfilePage } from './pages/ProfilePage'
import { AuthPages } from './pages/AuthPages'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { AdminPage } from './pages/AdminPage'
import { FeesPage } from './pages/FeesPage'
import KycPage from './pages/KycPage'
import DonationPage from './pages/DonationPage'
import WithdrawalPage from './pages/WithdrawalPage'

// ── Root Route ──
const rootRoute = createRootRoute({ 
  component: Layout 
})

// ── Protected Route Helper ──
const protectedBeforeLoad = () => {
  const token = localStorage.getItem('auth_token')
  if (!token) {
    throw redirect({ to: '/auth/login' })
  }
}

// ── Public Routes ──
const homeRoute = createRoute({ 
  getParentRoute: () => rootRoute, 
  path: '/', 
  component: HomePage 
})

const landingRoute = createRoute({ 
  getParentRoute: () => rootRoute, 
  path: '/landing', 
  component: LandingPage 
})

const campaignListRoute = createRoute({ 
  getParentRoute: () => rootRoute, 
  path: '/campaigns', 
  component: CampaignsPage 
})

const campaignDetailRoute = createRoute({ 
  getParentRoute: () => rootRoute, 
  path: '/campaigns/$campaignId', 
  component: CampaignDetailsPage 
})

const aboutRoute = createRoute({ 
  getParentRoute: () => rootRoute, 
  path: '/about', 
  component: AboutPage 
})

const contactRoute = createRoute({ 
  getParentRoute: () => rootRoute, 
  path: '/contact', 
  component: ContactPage 
})

const feesRoute = createRoute({ 
  getParentRoute: () => rootRoute, 
  path: '/fees', 
  component: FeesPage 
})

// ── Auth Routes ──
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/login',
  component: AuthPages.LoginPage,
})

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/register',
  component: AuthPages.RegisterPage,
})

const forgotPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/auth/forgot-password',
  component: ForgotPasswordPage,
})

// ── Protected Routes ──
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  beforeLoad: protectedBeforeLoad,
  component: DashboardPage,
})

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  beforeLoad: protectedBeforeLoad,
  component: ProfilePage,
})

const createCampaignRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/campaigns/create',
  beforeLoad: protectedBeforeLoad,
  component: CreateCampaignPage,
})

const donateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/donate/$campaignId',
  beforeLoad: protectedBeforeLoad,
  component: DonationPage,
})

const kycRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/kyc',
  beforeLoad: protectedBeforeLoad,
  component: KycPage,
})

const withdrawalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/withdrawals',
  beforeLoad: protectedBeforeLoad,
  component: WithdrawalPage,
})

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  beforeLoad: protectedBeforeLoad,
  component: AdminPage,
})

// ── Build Route Tree ──
export const routeTree = rootRoute.addChildren([
  // Public routes
  homeRoute,
  landingRoute,
  campaignListRoute,
  campaignDetailRoute,
  aboutRoute,
  contactRoute,
  feesRoute,
  
  // Auth routes
  loginRoute,
  registerRoute,
  forgotPasswordRoute,
  
  // Protected routes
  dashboardRoute,
  profileRoute,
  createCampaignRoute,
  donateRoute,
  kycRoute,
  withdrawalsRoute,
  adminRoute,
])
